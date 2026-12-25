import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';

export type DistributionPolicy = {
  profile: 'direct' | 'store';
  distributionIdentity: string;
  applicationUpdates: 'direct' | 'microsoft-store';
  bundledEnginesOnly: boolean;
  managedEngineUpdates: boolean;
  externalEngineOverrides: boolean;
  browserCookieImport: boolean;
  developerSupport: boolean;
  universalDownloader: boolean;
};

// The backend is authoritative. This build value only prevents Store builds
// from briefly mounting Direct-only UI before the policy contract loads.
export const buildDistributionProfile: DistributionPolicy['profile'] =
  import.meta.env?.VITE_ND_DISTRIBUTION_PROFILE === 'store' ? 'store' : 'direct';

const directFallback: DistributionPolicy = {
  profile: 'direct', distributionIdentity: 'direct', applicationUpdates: 'direct',
  bundledEnginesOnly: false, managedEngineUpdates: true, externalEngineOverrides: true,
  browserCookieImport: true, developerSupport: true, universalDownloader: true,
};

const storeFallback: DistributionPolicy = { ...directFallback, profile: 'store', distributionIdentity: 'store-profile', applicationUpdates: 'microsoft-store', bundledEnginesOnly: true, managedEngineUpdates: false, externalEngineOverrides: false, browserCookieImport: false, developerSupport: false };

export const useDistributionPolicy = () => {
  const [policy, setPolicy] = useState<DistributionPolicy | null>(null);
  useEffect(() => {
    let active = true;
    void invoke<DistributionPolicy>('get_distribution_policy')
      .then((value) => { if (active) setPolicy(value); })
      .catch(() => { if (active) setPolicy(buildDistributionProfile === 'store' ? storeFallback : directFallback); });
    return () => { active = false; };
  }, []);

  if (policy) return policy;
  if (buildDistributionProfile === 'store') {
    return storeFallback;
  }
  return directFallback;
};
