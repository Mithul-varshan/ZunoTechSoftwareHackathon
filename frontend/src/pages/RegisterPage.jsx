import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import StepIndicator from '../components/registration/StepIndicator';
import TeamDetailsStep from '../components/registration/TeamDetailsStep';
import TeamMembersStep from '../components/registration/TeamMembersStep';
import IdeaInfoStep from '../components/registration/IdeaInfoStep';
import PaymentSummaryStep from '../components/registration/PaymentSummaryStep';
import RegistrationSuccess from '../components/registration/RegistrationSuccess';
import { apiRequest } from '../services/api';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import {
  validateStep1,
  validateStep2,
  validateStep3,
} from '../utils/registrationValidation';
import './RegisterPage.css';

const EMPTY_MEMBER = {
  fullName: '',
  email: '',
  college: '',
  department: '',
  yearOfStudy: '',
};

export default function RegisterPage({ content }) {
  const feeInr = content?.registration?.feeInr ?? 500;
  const [step, setStep] = useState(1);

  const [team, setTeam] = useState({
    teamName: '',
    leaderName: '',
    leaderEmail: '',
    phone: '',
    college: '',
    department: '',
    yearOfStudy: '',
    city: '',
    state: '',
    password: '',
    confirmPassword: '',
  });

  const [members, setMembers] = useState([]);
  const [idea, setIdea] = useState({
    projectTitle: '',
    problemStatement: '',
    proposedSolution: '',
    domain: '',
    shortDescription: '',
  });

  const [errors, setErrors] = useState({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [paymentState, setPaymentState] = useState('idle');
  const [paymentError, setPaymentError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  function updateTeamField(field, value) {
    setTeam((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function addMember() {
    if (members.length >= 4) return;
    setMembers((prev) => [...prev, { ...EMPTY_MEMBER }]);
  }

  function removeMember(index) {
    setMembers((prev) => prev.filter((_, idx) => idx !== index));
    setErrors({});
  }

  function updateMember(index, field, value) {
    setMembers((prev) =>
      prev.map((m, idx) => (idx === index ? { ...m, [field]: value } : m))
    );
    setErrors({});
  }

  function updateIdeaField(field, value) {
    setIdea((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleNext() {
    if (step === 1) {
      const stepErrors = validateStep1(team);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }
    } else if (step === 2) {
      const stepErrors = validateStep2(team.leaderEmail, members);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }
    } else if (step === 3) {
      const stepErrors = validateStep3(idea);
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors);
        return;
      }
    }

    setErrors({});
    setStep((prev) => Math.min(4, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleBack() {
    setErrors({});
    setPaymentError('');
    setStep((prev) => Math.max(1, prev - 1));
  }

  async function handlePayNow() {
    setPaymentError('');

    const s1 = validateStep1(team);
    const s2 = validateStep2(team.leaderEmail, members);
    const s3 = validateStep3(idea);
    if (Object.keys(s1).length || Object.keys(s2).length || Object.keys(s3).length) {
      setPaymentError('Please review all previous steps for missing or invalid details.');
      return;
    }

    setPaymentState('creating_order');

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
      }

      const orderRes = await apiRequest('/registrations/create-order', {
        method: 'POST',
        body: {
          team: {
            teamName: team.teamName.trim(),
            leaderName: team.leaderName.trim(),
            leaderEmail: team.leaderEmail.trim().toLowerCase(),
            phone: team.phone.trim(),
            college: team.college.trim(),
            department: team.department.trim(),
            yearOfStudy: team.yearOfStudy,
            city: team.city.trim(),
            state: team.state.trim(),
            password: team.password,
          },
          members: members.map((m) => ({
            fullName: m.fullName.trim(),
            email: m.email.trim().toLowerCase(),
            college: m.college.trim(),
            department: m.department.trim(),
            yearOfStudy: m.yearOfStudy,
          })),
          idea: {
            projectTitle: idea.projectTitle.trim(),
            problemStatement: idea.problemStatement.trim(),
            proposedSolution: idea.proposedSolution.trim(),
            domain: idea.domain,
            shortDescription: idea.shortDescription.trim(),
          },
        },
      });

      const orderData = orderRes.data || orderRes;

      const options = {
        key: orderData.razorpayKeyId,
        amount: orderData.amountPaise,
        currency: orderData.currency || 'INR',
        name: 'ZunoTech Software Solutions',
        description: `ZunoTech Innovation Challenge – Team: ${team.teamName}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: team.leaderName,
          email: team.leaderEmail,
          contact: team.phone,
        },
        theme: {
          color: '#4285FF',
        },
        modal: {
          ondismiss: () => {
            setPaymentState('idle');
            setPaymentError(
              'Payment checkout was cancelled. Your registration is NOT confirmed until payment succeeds.'
            );
          },
        },
        handler: async (response) => {
          setPaymentState('verifying');
          try {
            const verifyRes = await apiRequest('/registrations/verify-payment', {
              method: 'POST',
              body: {
                registrationDraftId: orderData.registrationDraftId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });

            const verifiedData = verifyRes.data || verifyRes;
            if (verifiedData.token) {
              localStorage.setItem('zt_participant_token', verifiedData.token);
            }
            setConfirmation({
              registrationCode: verifiedData.registrationCode,
              teamName: verifiedData.teamName || team.teamName,
              leaderEmail: verifiedData.leaderEmail || team.leaderEmail,
              paymentId: verifiedData.paymentId || response.razorpay_payment_id,
            });
            setPaymentState('confirmed');
          } catch (verifyErr) {
            setPaymentState('idle');
            setPaymentError(
              verifyErr.message ||
                'Server-side payment verification failed. Please contact support with your Order ID.'
            );
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (failRes) => {
        setPaymentState('idle');
        const reason = failRes?.error?.description || 'Payment failed at gateway.';
        setPaymentError(`Payment failed: ${reason}. You may retry payment safely.`);
        try {
          await apiRequest('/registrations/payment-failed', {
            method: 'POST',
            body: {
              razorpay_order_id: orderData.razorpayOrderId,
              reason,
              code: failRes?.error?.code || null,
            },
          });
        } catch {
          // Non-blocking audit log
        }
      });

      setPaymentState('idle');
      rzp.open();
    } catch (err) {
      setPaymentState('idle');
      setPaymentError(err.message || 'Could not initiate payment order.');
    }
  }

  return (
    <>
      <div className="ambient-grid" aria-hidden="true" />
      <Navbar companyName={content.branding.companyName} />

      <main className="register-page">
        <div className="container-narrow">
          {confirmation ? (
            <RegistrationSuccess confirmation={confirmation} />
          ) : (
            <>
              <div className="register-page__header">
                <Link to="/" className="btn btn-ghost btn-sm" style={{ marginBottom: '0.75rem' }}>
                  <ArrowLeft size={15} />
                  Back to Challenge Home
                </Link>
                <h1>Team Registration</h1>
                <p>
                  ZunoTech Innovation Challenge • ₹{feeInr} flat fee per team (1–5 members)
                </p>
              </div>

              <StepIndicator currentStep={step} />

              <div className="glass-panel reg-card">
                {step === 1 && (
                  <TeamDetailsStep
                    data={team}
                    errors={errors}
                    onChange={updateTeamField}
                  />
                )}
                {step === 2 && (
                  <TeamMembersStep
                    leader={team}
                    members={members}
                    errors={errors}
                    onAddMember={addMember}
                    onRemoveMember={removeMember}
                    onUpdateMember={updateMember}
                  />
                )}
                {step === 3 && (
                  <IdeaInfoStep
                    data={idea}
                    errors={errors}
                    onChange={updateIdeaField}
                  />
                )}
                {step === 4 && (
                  <PaymentSummaryStep
                    team={team}
                    members={members}
                    idea={idea}
                    feeInr={feeInr}
                    acceptedTerms={acceptedTerms}
                    onToggleTerms={setAcceptedTerms}
                    paymentError={paymentError}
                    paymentState={paymentState}
                    onPayNow={handlePayNow}
                  />
                )}

                <div className="reg-nav-bar">
                  {step > 1 ? (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleBack}
                      disabled={paymentState === 'creating_order' || paymentState === 'verifying'}
                    >
                      <ArrowLeft size={16} />
                      Previous Step
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 4 && (
                    <button type="button" className="btn btn-primary" onClick={handleNext}>
                      Continue
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer content={content} />
    </>
  );
}

