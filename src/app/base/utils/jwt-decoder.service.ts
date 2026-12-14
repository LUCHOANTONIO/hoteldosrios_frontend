import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class JwtDecoderService {
  constructor() {
   }

  public decodeToken(jwt_token: string) {
    if (!jwt_token || typeof jwt_token !== 'string') {
      return { iat: 0, exp: 0 };
    }
    const parts = jwt_token.split('.');
    if (parts.length < 2) {
      return { iat: 0, exp: 0 };
    }
    try {
      const base64Url = parts[1]; // obtiene el contenido del payload header.payload.sign
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const paddedBase64 = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const jsonPayload = decodeURIComponent(
        atob(paddedBase64)
          .split('')
          .map((c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch {
      return { iat: 0, exp: 0 };
    }
  }
}
