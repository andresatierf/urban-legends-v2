// Written here, not read from the deployment: the component's default is PostHog's US cloud, and our data
// stays in the EU. In a file of its own because convex.config.ts can import no function module.
export const POSTHOG_HOST = "https://eu.i.posthog.com";
