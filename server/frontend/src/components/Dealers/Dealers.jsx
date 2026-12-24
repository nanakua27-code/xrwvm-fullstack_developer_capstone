import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";

import positive_icon from "../assets/positive.png";
import neutral_icon from "../assets/neutral.png";
import negative_icon from "../assets/negative.png";
import review_icon from "../assets/reviewbutton.png";

import Header from '../Header/Header';

<<<<<<< HEAD
const Dealer = () => {

    const { id } = useParams();

    const [dealer, setDealer] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [unreviewed, setUnreviewed] = useState(false);
    const [loading, setLoading] = useState(true);

    const dealer_url = `/djangoapp/dealer/${id}`;
    const reviews_url = `/djangoapp/dealer/${id}/reviews`;
    const post_review = `/postreview/${id}`;

    useEffect(() => {

        const loadData = async () => {

            try {

                const dealerResponse = await fetch(dealer_url);
                const dealerData = await dealerResponse.json();

                if (!dealerResponse.ok || !dealerData.dealer) {
                    throw new Error("Unable to load dealer");
                }

                setDealer(dealerData.dealer);

                const reviewsResponse = await fetch(reviews_url);
                const reviewsData = await reviewsResponse.json();

                if (!reviewsResponse.ok) {
                    throw new Error("Unable to load reviews");
                }

                if (Array.isArray(reviewsData.reviews) &&
                    reviewsData.reviews.length > 0) {

                    setReviews(reviewsData.reviews);

                } else {

                    setUnreviewed(true);

                }

            } catch (error) {

                console.error("Error loading dealer:", error);
=======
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
>>>>>>> 8ebd776 (Complete dealership reviews and post review functionality)

            } finally {

                setLoading(false);

            }
<<<<<<< HEAD

        };

        loadData();

    }, [dealer_url, reviews_url]);

    const senti_icon = (sentiment) => {

        if (sentiment === "positive") return positive_icon;
        if (sentiment === "negative") return negative_icon;

        return neutral_icon;

=======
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
>>>>>>> 8ebd776 (Complete dealership reviews and post review functionality)
    };

    const isLoggedIn =
        sessionStorage.getItem("username") !== null;

    return (

<<<<<<< HEAD
        <div style={{ margin: "20px" }}>

            <Header />

            {loading ? (

                <h3>Loading dealer details...</h3>

            ) : dealer ? (

                <>

                    <div style={{ marginTop: "10px" }}>

                        <h1 style={{ color: "grey" }}>

                            {dealer.full_name}

                            {isLoggedIn && (

                                <a href={post_review}>

                                    <img
                                        src={review_icon}
                                        style={{
                                            width: '10%',
                                            marginLeft: '10px',
                                            marginTop: '10px'
                                        }}
                                        alt="Post Review"
                                    />

                                </a>

                            )}

                        </h1>

                        <h4 style={{ color: "grey" }}>

                            {dealer.city}, {dealer.address},
                            {" "}Zip - {dealer.zip}, {dealer.state}

                        </h4>

                    </div>

                    <div className="reviews_panel">

                        {reviews.length === 0 && unreviewed ? (

                            <div>No reviews yet!</div>

                        ) : reviews.map((review, index) => (

                            <div className="review_panel" key={index}>

                                <img
                                    src={senti_icon(review.sentiment)}
                                    className="emotion_icon"
                                    alt="Sentiment"
                                />

                                <div className="review">
                                    {review.review}
                                </div>

                                <div className="reviewer">
                                    {review.name} {review.car_make}
                                    {" "}{review.car_model}
                                    {" "}{review.car_year}
                                </div>

                            </div>

                        ))}

                    </div>

                </>

            ) : (

                <h3>Dealer not found.</h3>

            )}
=======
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
>>>>>>> 8ebd776 (Complete dealership reviews and post review functionality)

        </div>

    );

};

export default Dealer;
