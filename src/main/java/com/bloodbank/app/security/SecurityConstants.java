package com.bloodbank.app.security;

public class SecurityConstants {

	public static final String[] PUBLIC_URLS = {
		    "/",
		    "/api/auth/**",
		    "/api/hospitals/public/**",
		    "/api/scheduler/**",   
		    "/ws/**"
		};
}