import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import "./Dealers.css";
import "../assets/style.css";

import positive_icon from "../assets/positive.png";
import neutral_icon from "../assets/neutral.png";
import negative_icon from "../assets/negative.png";
import review_icon from "../assets/reviewbutton.png";

import Header from '../Header/Header';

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

            } finally {

                setLoading(false);

            }

        };

        loadData();

    }, [dealer_url, reviews_url]);

    const senti_icon = (sentiment) => {

        if (sentiment === "positive") return positive_icon;
        if (sentiment === "negative") return negative_icon;

        return neutral_icon;

    };

    const isLoggedIn =
        sessionStorage.getItem("username") !== null;

    return (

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

        </div>

    );

};

export default Dealer;
