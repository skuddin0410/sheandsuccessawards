/** Where the public website runs (canonical links, CORS). */
export const getSiteURL = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://sheandsuccessawards.ca').replace(/\/$/, '')
/** The website that shows this content ("View website"); during the move, the Amplify address. */
export const getWebsiteURL = () => (process.env.WEBSITE_URL || getSiteURL()).replace(/\/$/, '')
/** Where this CMS runs. */
export const getServerURL = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/$/, '')
