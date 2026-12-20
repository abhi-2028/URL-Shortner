import { Outlet } from "@tanstack/react-router";
import Navbar from "./components/Navbar.jsx";
import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { getCurrentUser } from "./api/user.api.js";
import { login } from "./store/slice/authSlice.js";
import { useQuery } from "@tanstack/react-query";

const RootLayout = () => {
    const dispatch = useDispatch();
    const { data } = useQuery({
        queryKey: ['currentUser'],
        queryFn: getCurrentUser,
        retry: false,
    });

    useEffect(() => {
        if(data?.user) {
            dispatch(login(data.user));
        }
    }, [data, dispatch]);

    return (
        <>
            <Navbar />
            <Outlet />
        </>
    );
}

export default RootLayout;