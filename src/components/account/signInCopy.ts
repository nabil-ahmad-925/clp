export type SignInStep = 'signin' | 'new-password' | 'two-step' | 'forgot' | 'reset' | 'confirm';

/** Each sign-in step's heading, lead and button (SignInForm). `address`: the e-mail they typed. */
export function signInCopy(step: SignInStep, studio: boolean, address: string) {
  return {
    signin: {
      title: studio ? 'Partner Sign In' : 'Sign In',
      text: studio
        ? 'Sign in with your CLP partner account to use the design studio, live mockups, saved designs and partner pricing.'
        : 'Sign in with your CLP account. Partners get the design studio, saved designs and partner pricing in the shop.',
      button: 'Sign In',
    },
    'new-password': {
      title: 'Choose Your Password',
      text: 'You’re signing in for the first time with your temporary password. Choose your own to continue.',
      button: 'Save and Sign In',
    },
    'two-step': {
      title: 'Enter Your Code',
      text: 'Two-step sign-in is on for this account. Open your authenticator app and enter the 6-digit code for Compete Like Pros.',
      button: 'Sign In',
    },
    forgot: { title: 'Reset Your Password', text: 'Enter your account’s email and we’ll send you a 6-digit code to choose a new password.', button: 'Send Code' },
    reset: { title: 'Choose a New Password', text: `If ${address} has a CLP account, we’ve emailed it a 6-digit code. Enter it and your new password.`, button: 'Save Password' },
    confirm: { title: 'Confirm Your Email', text: `Your email isn’t confirmed yet. Enter the 6-digit code we sent to ${address}.`, button: 'Confirm and Sign In' },
  }[step];
}
