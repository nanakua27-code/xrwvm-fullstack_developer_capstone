
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import "./Login.css";
import Header from '../Header/Header';

const Login = ({ onClose }) => {

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const login_url = "/djangoapp/login";

  const login = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(login_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userName: userName,
          password: password
        }),
      });

      const json = await res.json();

      if (res.ok && json.status === "Authenticated") {

        sessionStorage.setItem('username', json.userName);

        navigate('/dealers');

      } else {
        alert(
          json.error ||
          "The user could not be authenticated."
        );
      }

    } catch (error) {
      console.error("Login error:", error);

      alert("Unable to connect to the login server.");
    }
  };

  return (
    <div>
      <Header />

      <div onClick={onClose}>
        <div
          onClick={(e) => e.stopPropagation()}
          className='modalContainer'
        >
          <form
            className="login_panel"
            onSubmit={login}
          >

            <div>
              <span className="input_field">
                Username
              </span>

              <input
                type="text"
                name="username"
                placeholder="Username"
                className="input_field"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>

            <div>
              <span className="input_field">
                Password
              </span>

              <input
                name="psw"
                type="password"
                placeholder="Password"
                className="input_field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div>
              <input
                className="action_button"
                type="submit"
                value="Login"
              />

              <input
                className="action_button"
                type="button"
                value="Cancel"
                onClick={() => navigate('/dealers')}
              />
            </div>

            <a
              className="loginlink"
              href="/register"
            >
              Register Now
            </a>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
