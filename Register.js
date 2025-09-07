import React,{useState} from "react";
import axios from "axios";
import {useNavigate} from "react-router-dom";
function Register(){
    const[email,SetEmail]=useState();
    const[password,setPassword]=useState();
      const navigate = useNavigate();


    const handleEmailText=(e)=>{
        SetEmail(e.target.value);
    }
    const handlePasswordText=(e)=>{
        setPassword(e.target.value);
    }
    
    const handleRegisterButton=async(e)=>{
         e.preventDefault();
        try{
            axios.post("http://localhost:5000/api/register",{email,password});
             alert('Registration successful! You can now log in.');
             navigate('/login');
        }catch(error){
        alert('Registration failed. Maybe the user already exists.');
        }
        
    }
 return(
    <form>
        <h2>Registration Form</h2>
        <input type="email" value={email} onChange={handleEmailText} placeholder="Enter Email" required/>
        <br/>
        <input type="password" value={password} onChange={handlePasswordText} placeholder="Enter Password" required/>
        <br/>
        <button type="submit" onClick={handleRegisterButton}>Register</button>
    </form>
 );   
}export default Register;