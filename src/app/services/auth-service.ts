import { HttpClient } from '@angular/common/http';
import { EventEmitter, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse } from '../models/AuthResponse';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  public token="";
  private http=inject(HttpClient);
  private router=inject(Router);
  private readonly apiKey=environment.firebaseApiKey;
  private readonly authUrl=environment.firebaseAuthUrl;
  public onLoginEvent = new EventEmitter();

  constructor (){
    const tmp=localStorage.getItem("token");
    if (tmp!=null){
      this.token=JSON.parse(tmp);
    }
  }

  public isLoggedIn() {
    return this.token!="";
  }
  private onLogin(){
    localStorage.setItem("token",JSON.stringify(this.token));
    this.onLoginEvent.emit(true);
  }
  public login(email:string, password:string) {
    return this.http.post<AuthResponse>(`${this.authUrl}:signInWithPassword?key=${this.apiKey}`, {
      email:email,
      password:password,
      returnSecureToken:true
    }).pipe(
      tap((data)=>{
        this.token=data.idToken;
        this.onLogin();
      })
    );
  }
  public register(email:string, password:string) {
    return this.http.post<AuthResponse>(`${this.authUrl}:signUp?key=${this.apiKey}`, {
      email:email,
      password:password,
      returnSecureToken:true
    }).pipe(
      tap((data)=>{
        this.token=data.idToken;
        this.onLogin();
      })
    );
  }

  public logOut(){
    localStorage.removeItem("token");
    this.token="";
    this.onLoginEvent.emit(false);
    this.router.navigate(["/login"]);
  }
}
