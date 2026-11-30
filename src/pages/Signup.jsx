
import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut
} from 'firebase/auth';

import { auth, db } from '../services/firebase';
import {
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

function detectRole(email) {
  const normalizedEmail = email.trim().toLowerCase();

  if (normalizedEmail === 'hodcsbs@tce.edu') {
    return 'hod';
  }

  if (normalizedEmail === 'admincsbs@tce.edu') {
    return 'admin';
  }

  if (normalizedEmail.endsWith('@student.tce.edu')) {
    return 'student';
  }

  if (normalizedEmail.endsWith('@tce.edu')) {
    return 'faculty';
  }

  return null;
}
function validatePassword(password) {
  return {
    minLength: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  };
}

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordChecks = validatePassword(password);

  const isPasswordValid =
  Object.values(passwordChecks).every(Boolean);

  const passwordScore =
  Object.values(passwordChecks).filter(Boolean).length;

const passwordStrength =
  password.length === 0 ? '' :
  passwordScore <= 2 ? 'Weak' :
  passwordScore <= 4 ? 'Medium' :
  'Strong';

  async function handleSignup(event) {
    event.preventDefault();
    setMessage('');

    const role = detectRole(email);

    if (!role) {
      setMessage('Invalid college email address.');
      return;
    }

    if (role === 'hod' || role === 'admin') {
      setMessage('HOD and Admin cannot register here.');
      return;
    }
    if (!isPasswordValid) {
  setMessage(
    'Please create a strong password that meets all requirements.'
  );
  return;
}

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      const userCredential =
        await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );

        const user = userCredential.user;

        console.log("Registered Email:", user.email);
        console.log("Email Verified:", user.emailVerified);

      await updateProfile(userCredential.user, {
        displayName: name.trim()
      });

      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name: name.trim(),
        email: normalizedEmail,
        role: role,
        createdAt: serverTimestamp()
      });

      await sendEmailVerification(userCredential.user);

      await signOut(auth);

      setMessage(
        'Registration successful! Check your email to verify your account.'
      );

      setName('');
      setEmail('');
      setPassword('');

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mt-5">
      <div className="card shadow p-4 mx-auto"
        style={{ maxWidth: '450px' }}>

        <h2 className="text-center mb-4">Create Account</h2>

        <form onSubmit={handleSignup}>

          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">College Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
  <label className="form-label">Password</label>

  <input
    type="password"
    className="form-control"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    minLength={8}
    autoComplete="new-password"
    required
  />

  {password.length > 0 && (
    <div className="mt-2">

      <p className="mb-1">
        Password Strength:
        <strong className={
          passwordStrength === 'Weak'
            ? 'text-danger'
            : passwordStrength === 'Medium'
            ? 'text-warning'
            : 'text-success'
        }>
          {' '}{passwordStrength}
        </strong>
      </p>

      {Object.entries({
        minLength: 'At least 8 characters',
        uppercase: 'One uppercase letter',
        lowercase: 'One lowercase letter',
        number: 'One number',
        special: 'One special character'
      }).map(([key, label]) => (
        <div key={key} className="small">
          <span className={
            passwordChecks[key]
              ? 'text-success'
              : 'text-danger'
          }>
            {passwordChecks[key] ? '✓' : '✗'}
          </span>
          {' '}{label}
        </div>
      ))}

    </div>
  )}
</div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

        </form>

        {message && (
          <div className="alert alert-info mt-3">
            {message}
          </div>
        )}

      </div>
    </div>
  );
}

export default Signup;
