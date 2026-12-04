import { useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { fetchPublicConfig } from '../services/api';

function mergeContent(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  return {
    branding: { ...base.branding, ...(incoming.branding || {}) },
    registration: { ...base.registration, ...(incoming.registration || {}) },
    prizePool: {
      ...base.prizePool,
      ...(incoming.prizePool || {}),
      distributions: Array.isArray(incoming.prizePool?.distributions)
        ? incoming.prizePool.distributions
        : base.prizePool.distributions,
    },
    rounds:
      Array.isArray(incoming.rounds) && incoming.rounds.length > 0
        ? base.rounds.map((defaultRound) => {
            const found = incoming.rounds.find(
              (r) => Number(r.roundNumber) === defaultRound.roundNumber
            );
            return found ? { ...defaultRound, ...found } : defaultRound;
          })
        : base.rounds,
    faqs:
      Array.isArray(incoming.faqs) && incoming.faqs.length > 0
        ? incoming.faqs
        : base.faqs,
    contact: {
      ...base.contact,
      ...(incoming.contact || {}),
      socials: {
        ...base.contact.socials,
        ...(incoming.contact?.socials || {}),
      },
    },
    policies: {
      ...base.policies,
      ...(incoming.policies || {}),
    },
  };
}

export function useSiteContent() {
  const [content, setContent] = useState(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicConfig()
      .then((res) => {
        if (!active) return;
        const data = res?.data || res;
        setContent(mergeContent(DEFAULT_SITE_CONTENT, data));
      })
      .catch(() => {
        // Keep clean defaults if backend API is not reachable yet
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { content, loading };
}

