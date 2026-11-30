
import { useState } from 'react';

import {
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';

import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from '../services/firebase';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage('');

    try {
      setLoading(true);

      // Step 1: Authenticate the user
      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );

      const user = userCredential.user;

      // Step 2: Check email verification
      if (!user.emailVerified) {
        await signOut(auth);

        setMessage(
          'Please verify your email before logging in.'
        );

        return;
      }

      // Step 3: Retrieve user details from Firestore
      const userDoc = await getDoc(
        doc(db, 'users', user.uid)
      );

      if (!userDoc.exists()) {
        await signOut(auth);

        setMessage(
          'User profile not found. Please contact the administrator.'
        );

        return;
      }

      // Step 4: Get the user's role
      const userData = userDoc.data();
      const role = userData.role;

      const allowedRoles = [
        'student',
        'faculty',
        'hod',
        'admin'
      ];

      if (!allowedRoles.includes(role)) {
        await signOut(auth);

        setMessage('Invalid user role. Contact the administrator.');
        return;
      }

      setMessage(
        `Login successful! Welcome, ${userData.name}. Role: ${role}`
      );

    } catch (error) {
      console.error('Login error:', error);

      if (error.code === 'auth/invalid-credential') {
        setMessage('Invalid email or password.');
      } else if (error.code === 'auth/too-many-requests') {
        setMessage('Too many attempts. Please try again later.');
      } else {
        setMessage(error.message);
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-5">

          <div className="card shadow p-4">

            <h2 className="text-center mb-3">
              Login
            </h2>

            <p className="text-center text-muted">
              Welcome to the CSBS Timetable System
            </p>

            <form onSubmit={handleLogin}>

              <div className="mb-3">
                <label className="form-label">
                  College Email
                </label>

                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your college email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Password
                </label>

                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

            </form>

            {message && (
              <div className="alert alert-info mt-3 mb-0">
                {message}
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}

export default Login;
