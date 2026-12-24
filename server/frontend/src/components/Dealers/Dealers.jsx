import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";

import positive_icon from "../assets/positive.png";
import neutral_icon from "../assets/neutral.png";
import negative_icon from "../assets/negative.png";
import review_icon from "../assets/reviewbutton.png";

import Header from '../Header/Header';

const Dealers = () => {

    const [dealersList, setDealersList] = useState([]);
    const [allDealers, setAllDealers] = useState([]);
    const [states, setStates] = useState([]);
    const [selectedState, setSelectedState] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const dealer_url = "/djangoapp/get_dealers";

    useEffect(() => {

        const get_dealers = async () => {

            try {

                const response = await fetch(dealer_url);

                if (!response.ok) {
                    throw new Error(
                        `API Error: ${response.status}`
                    );
                }

                const data = await response.json();

                const dealers = Array.isArray(data)
                    ? data
                    : data.dealers;

                if (!Array.isArray(dealers)) {
                    throw new Error(
                        "Invalid dealership response"
                    );
                }

                setAllDealers(dealers);
                setDealersList(dealers);

                const uniqueStates = [
                    ...new Set(
                        dealers
                            .map(dealer => dealer.state)
                            .filter(Boolean)
                    )
                ].sort();

                setStates(uniqueStates);

            } catch (err) {

                console.error(
                    "Error loading dealerships:",
                    err
                );

                setError(
                    "Unable to load dealerships."
                );

            } finally {

                setLoading(false);

            }
        };

        get_dealers();

    }, []);

    const filterDealers = (state) => {

        setSelectedState(state);

        if (state === "All") {

            setDealersList(allDealers);

        } else {

            setDealersList(
                allDealers.filter(
                    dealer => dealer.state === state
                )
            );

        }
    };

    const isLoggedIn =
        sessionStorage.getItem("username") !== null;

    return (

        <div>

            <Header />

            <div className="container">

                <h2>Car Dealerships</h2>

                {loading && (
                    <p>Loading dealerships...</p>
                )}

                {error && (
                    <p>{error}</p>
                )}

                {!loading && !error && (

                    <>

                        <div className="form-group">

                            <label htmlFor="state">
                                Select State:
                            </label>

                            <select
                                id="state"
                                className="form-control"
                                value={selectedState}
                                onChange={(e) =>
                                    filterDealers(e.target.value)
                                }
                            >

                                <option value="All">
                                    All States
                                </option>

                                {states.map(state => (

                                    <option
                                        key={state}
                                        value={state}
                                    >
                                        {state}
                                    </option>

                                ))}

                            </select>

                        </div>

                        <table className="table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Dealer Name</th>
                                    <th>City</th>
                                    <th>Address</th>
                                    <th>Zip</th>
                                    <th>State</th>

                                    {isLoggedIn && (
                                        <th>Review Dealer</th>
                                    )}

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

                                {dealersList.length === 0 && (

                                    <tr>
                                        <td colSpan={isLoggedIn ? 7 : 6}>
                                            No dealerships found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </>

                )}

            </div>

        </div>

    );

};

export default Dealers;
