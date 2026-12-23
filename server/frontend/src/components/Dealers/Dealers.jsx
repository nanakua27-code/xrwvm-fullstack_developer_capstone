import React, { useState, useEffect } from 'react';
import "./Dealers.css";
import "../assets/style.css";
import Header from '../Header/Header';
import review_icon from "../assets/reviewicon.png";

const Dealers = () => {
  const [dealersList, setDealersList] = useState([]);
  const [allDealers, setAllDealers] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dealer_url = "/djangoapp/get_dealers";

  useEffect(() => {
    const get_dealers = async () => {
      try {
        const response = await fetch(dealer_url);

        if (!response.ok) {
          throw new Error("Failed to fetch dealerships");
        }

        const data = await response.json();

        // Support Django's JSON array response
        const dealers = Array.isArray(data)
          ? data
          : data.dealers || [];
        if (!Array.isArray(dealers)) {
            throw new Error("Unexpected dealership response format");
            }
        setAllDealers(dealers);
        setDealersList(dealers);

        const uniqueStates = [
          ...new Set(dealers.map(dealer => dealer.state))
        ].sort();

        setStates(uniqueStates);

      } catch (err) {
        console.error(err);
        setError("Unable to load dealerships.");

      } finally {
        setLoading(false);
      }
    };

    get_dealers();
  }, []);

  const filterDealers = (state) => {
    if (state === "All") {
      setDealersList(allDealers);
    } else {
      setDealersList(
        allDealers.filter(dealer => dealer.state === state)
      );
    }
  };

  const isLoggedIn =
    sessionStorage.getItem("username") !== null;

  return (
    <div>
      <Header />

      <h2>Car Dealerships</h2>

      {loading && <p>Loading dealerships...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Dealer Name</th>
              <th>City</th>
              <th>Address</th>
              <th>Zip</th>

              <th>
                <select
                  id="state"
                  defaultValue="All"
                  onChange={(e) => filterDealers(e.target.value)}
                >
                  <option value="All">All States</option>

                  {states.map(state => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </th>

              {isLoggedIn && <th>Review Dealer</th>}
            </tr>
          </thead>

          <tbody>
            {dealersList.map(dealer => (
              <tr key={dealer.id}>
                <td>{dealer.id}</td>

                <td>
                  <a href={`/dealer/${dealer.id}`}>
                    {dealer.full_name}
                  </a>
                </td>

                <td>{dealer.city}</td>
                <td>{dealer.address}</td>
                <td>{dealer.zip}</td>
                <td>{dealer.state}</td>

                {isLoggedIn && (
                  <td>
                    <a href={`/postreview/${dealer.id}`}>
                      <img
                        src={review_icon}
                        className="review_icon"
                        alt="Post Review"
                      />
                    </a>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Dealers;
