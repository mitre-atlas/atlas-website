import { ATLAS_DATA_GITHUB_URL } from '@/config/env'

export const ATTACK_FLOW_BUILDER_URL =
  'https://center-for-threat-informed-defense.github.io/attack-flow/ui/'

/** Attack Flow assets intentionally follow GitHub's latest published release. */
export function getLatestAttackFlowUrls(studyId, repositoryUrl = ATLAS_DATA_GITHUB_URL) {
  const filename = `attack-flow-${studyId}.json`
  const downloadUrl = `${repositoryUrl.replace(/\/+$/, '')}/releases/latest/download/${encodeURIComponent(filename)}`
  const viewer = new URL(ATTACK_FLOW_BUILDER_URL)
  viewer.searchParams.set('src', downloadUrl)
  return { filename, downloadUrl, viewerUrl: viewer.href }
}
