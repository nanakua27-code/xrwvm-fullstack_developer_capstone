import React from 'react';
import "../assets/style.css";
import "../assets/bootstrap.min.css";

const Header = () => {

  const logout = async (e) => {
    e.preventDefault();

    const logout_url = "/djangoapp/logout";

    try {
      const res = await fetch(logout_url, {
        method: "POST",
      });

      if (res.ok) {
        const username = sessionStorage.getItem('username');

        sessionStorage.removeItem('username');

        alert("Logging out " + username + "...");

        window.location.href = "/login/";

      } else {
        alert("The user could not be logged out.");
      }

    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to connect to the server.");
    }
  };

  const curr_user = sessionStorage.getItem('username');

  return (
    <div>
      <nav
        className="navbar navbar-expand-lg navbar-light"
        style={{
          backgroundColor: "darkturquoise",
          height: "1in"
        }}
      >

        <div className="container-fluid">

          <h2 style={{ paddingRight: "5%" }}>
            Dealerships
          </h2>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarText"
            aria-controls="navbarText"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div
            className="collapse navbar-collapse"
            id="navbarText"
          >

            <ul className="navbar-nav me-auto mb-2 mb-lg-0">

              <li className="nav-item">
                <a
                  className="nav-link active"
                  style={{ fontSize: "larger" }}
                  href="/"
                >
                  Home
                </a>
              </li>

              <li className="nav-item">
                <a
                  className="nav-link"
                  style={{ fontSize: "larger" }}
                  href="/about/"
                >
                  About Us
                </a>
              </li>

              <li className="nav-item">
                <a
                  className="nav-link"
                  style={{ fontSize: "larger" }}
                  href="/contact/"
                >
                  Contact Us
                </a>
              </li>

            </ul>

            <span className="navbar-text">

              <div
                className="loginlink"
                id="loginlogout"
              >

                {curr_user ? (
                  <div className="input_panel">

                    <span className="username">
                      {curr_user}
                    </span>

                    <a
                      className="nav_item"
                      href="/djangoapp/logout"
                      onClick={logout}
                    >
                      Logout
                    </a>

                  </div>
                ) : (
                  <div className="input_panel">
                    <a className="nav_item" href="/login/">
                      Login
                    </a>

                    <a className="nav_item" href="/register/">
                      Register
                    </a>
                  </div>
                )}

              </div>

            </span>

          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;
