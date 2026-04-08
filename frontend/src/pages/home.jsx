import React, { useEffect } from "react"
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Home = () => {
    const navigate = useNavigate();
     const fetchUser = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get("http://localhost:3000/auth/home", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            if (response.status !== 200) {
               
            }
        } catch (error) {
            navigate("/login");
        }
    }
    useEffect(() => {
       
        fetchUser();
    }, []);
    return (
        <div className='text-3xl text-blue-500 font-bold flex items-center justify-center h-screen'>
            <h1 className="text-3xl font-bold">Welcome to Home Page</h1>
        </div>
    );
}
export default Home