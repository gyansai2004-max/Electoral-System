// DEPRECATED: Mock data has been replaced with MongoDB backend integration.
// All data is now persisted in MongoDB and accessed through the API.
// See DATABASE_SETUP.md for setup instructions.

// This file is kept for reference only and should not be used.
// All components now use apiClient.ts to fetch data from the backend.

export const demoCertentials_DEPRECATED = {
  voter: { email: "rajesh@example.com", password: "voter123" },
  blo: { email: "anil.blo@gov.in", password: "blo123" },
  admin: { email: "admin@eci.gov.in", password: "admin123" },
};

