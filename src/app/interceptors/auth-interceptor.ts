import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth-service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth=inject(AuthService);

  if (auth.isLoggedIn()){
    const token=auth.token;
    const authRequest=req.clone({
      setParams:{
        auth:token
      }
    });
    return next(authRequest);
  }

  return next(req);
};
