# Implementing-OAuth-2.0-

Implementing a simple OAuth 2.0 environment where client servers try to access resources via OAuth flow

# Understanding the flow

```
The user is goes to client/login
There he is redirected to the oauth/login with client_id, callback for client/auth-code api, scopes required and state
The user is authenticated there(basic username and password is assumed)
After authenticating the user, user is asked to allow the scopes to be allowed for this client
Are the scopes of the clients stored in the auth DB
Afterwards an auth-code is generated(which is also stored in the DB) and returned in the callback with state
The callback triggers the client/auth-code api call with auth-code and state
The state is checked here
Client send the auth-code to oauth/tokens
the auth-code is verified by the Auth Server by checking the DB
the access-token and refresh token is sent back with the scopes of user allowed encoded in it

Now the client can make the api call to resource backend here
Scopes and rate limiting is verified
request is logged and then we are returning the data
```

# Authorisation Server

## APIS:

- POST /oauth/client/register
  - Basic form tag which stores the data into a table and create a unique client_id and client_secret(only the hash is stored)

- GET /oauth/authorize
  - query: {client_id, state, scopes, redirect_uri}
  - Here a username and password will be attached and store all the above in the DB
  - Generate a auth-code with an expiry timestamp for this
  - Note: Here the callback will be triggered to client/callback

- POST /oauth/token
  - query: {auth-code}
  - Verify the auth-code and then check if it is available
  - Create refresh token and access tokens with the credentials and then return both of them
- POST /oauth/refresh-access-token
  - Using the refresh token
    - either all a new access token or
    - return an error

# Client Server

## APIs:

- GET client/login
  - Generate random state
  - Store state
  - Redirect to /oauth/authorize
- GET client/callback
  - Receive code and state
  - Verify state
  - Call POST /oauth/token
  - Store access/refresh tokens
  - Create user session
  - Redirect user to dashboard

# Resource Server

## APIs:

- oauth/users
  - Check the rate limiting
  - Log the request
  - check the scopes and access token
  - return the user data
