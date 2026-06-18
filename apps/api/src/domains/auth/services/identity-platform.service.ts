import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleAuth } from 'google-auth-library';

interface SignUpResponse {
  localId: string;
  email: string;
  idToken: string;
  refreshToken: string;
}

interface SignInResponse {
  localId: string;
  email: string;
  displayName?: string;
  idToken: string;
  refreshToken: string;
}

interface IdpSignInResponse {
  localId: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
  idToken: string;
  refreshToken: string;
}

interface LookupResponse {
  users: Array<{
    localId: string;
    email: string;
    displayName?: string;
    photoUrl?: string;
  }>;
}

@Injectable()
export class IdentityPlatformService {
  private readonly logger = new Logger(IdentityPlatformService.name);
  private readonly apiKey: string;
  private readonly projectId: string;
  private readonly appUrl: string;
  private readonly googleAuth: GoogleAuth;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('gcp.apiKey', '');
    this.projectId = this.configService.get<string>('gcp.projectId', '');
    this.appUrl = this.configService.get<string>('app.url', 'http://localhost');

    const serviceAccountEmail = this.configService.get<string>(
      'gcp.serviceAccountEmail',
      '',
    );
    const privateKey = this.configService.get<string>('gcp.privateKey', '');

    // Use explicit credentials when available (CI / production),
    // otherwise fall back to Application Default Credentials (local dev).
    this.googleAuth = new GoogleAuth({
      ...(serviceAccountEmail && privateKey
        ? {
            credentials: {
              client_email: serviceAccountEmail,
              private_key: privateKey,
            },
          }
        : {}),
      scopes: ['https://www.googleapis.com/auth/identitytoolkit'],
    });
  }

  private async getAccessToken(): Promise<string> {
    const client = await this.googleAuth.getClient();
    const tokenResponse = await client.getAccessToken();
    return tokenResponse.token ?? '';
  }

  async signUp(
    email: string,
    password: string,
    displayName?: string,
  ): Promise<SignUpResponse> {
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        displayName,
        returnSecureToken: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      this.logger.error(`Identity Platform signUp failed: ${JSON.stringify(error)}`);
      throw new UnauthorizedException('Failed to create account');
    }

    return response.json() as Promise<SignUpResponse>;
  }

  async signInWithPassword(
    email: string,
    password: string,
  ): Promise<SignInResponse> {
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      this.logger.error(`Identity Platform signIn failed: ${JSON.stringify(error)}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    return response.json() as Promise<SignInResponse>;
  }

  async signInWithIdp(googleIdToken: string): Promise<IdpSignInResponse> {
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        postBody: `id_token=${googleIdToken}&providerId=google.com`,
        requestUri: this.appUrl,
        returnIdpCredential: true,
        returnSecureToken: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      this.logger.error(`Identity Platform IDP signIn failed: ${JSON.stringify(error)}`);
      throw new UnauthorizedException('Google sign-in failed');
    }

    return response.json() as Promise<IdpSignInResponse>;
  }

  async deleteUser(localId: string): Promise<void> {
    const accessToken = await this.getAccessToken();
    const url = `https://identitytoolkit.googleapis.com/v1/projects/${this.projectId}/accounts:delete`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ localId }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      this.logger.warn(`Failed to delete Identity Platform user ${localId}: ${JSON.stringify(error)}`);
    }
  }

  async lookupUser(localId: string): Promise<LookupResponse> {
    const accessToken = await this.getAccessToken();
    const url = `https://identitytoolkit.googleapis.com/v1/projects/${this.projectId}/accounts:lookup`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ localId: [localId] }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      this.logger.error(`Identity Platform lookup failed: ${JSON.stringify(error)}`);
      throw new UnauthorizedException('User lookup failed');
    }

    return response.json() as Promise<LookupResponse>;
  }
}
