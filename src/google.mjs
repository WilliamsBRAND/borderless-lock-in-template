import { google } from 'googleapis';

export function googleClients(credentials) {
  const auth = new google.auth.OAuth2(
    credentials.client_id,
    credentials.client_secret,
    'http://localhost'
  );
  auth.setCredentials({ refresh_token: credentials.refresh_token });

  return {
    auth,
    drive: google.drive({ version: 'v3', auth }),
    sheets: google.sheets({ version: 'v4', auth }),
    gmail: google.gmail({ version: 'v1', auth })
  };
}
