import { getBaseUrl } from "@/customization/utils/urls";

export const customBuildUrl = (flowId: string, playgroundPage?: boolean) => {
  return `${getBaseUrl()}build/${flowId}/flow`;
};

export const customCancelBuildUrl = (
  jobId: string,
  playgroundPage?: boolean,
) => {
  return `${getBaseUrl()}build/${jobId}/cancel`;
};

export const customEventsUrl = (jobId: string, playgroundPage?: boolean) => {
  return `${getBaseUrl()}build/${jobId}/events`;
};
