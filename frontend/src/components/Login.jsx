// Login.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import AxiosInstance from "./AxiosInstance";
import MyMessage from "./Message";
import MyTextField from "./forms/MyTextField";
import MyPassField from "./forms/MyPassField";
import MyButton from "./forms/MyButton";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";

const BACKGROUND_IMAGE_PATH = "/login.png";

const Login = () => {
  const schema = yup.object({
    email: yup.string().required('Email is required').email('Please enter a valid email address'),
    password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters long')
  });

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange'
  });

  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);

  const submission = async (data) => {
    try {
      localStorage.clear();
      const loginResponse = await AxiosInstance.post('login/', {
        email: data.email,
        password: data.password,
      });

      if (loginResponse.data.token && loginResponse.data.user) {
        const { token, user } = loginResponse.data;
        localStorage.setItem('Token', token);
        localStorage.setItem('username', user.username);
        localStorage.setItem('email', user.email);
        localStorage.setItem('userId', user.id);
        localStorage.setItem('year_group', user.year_group);
        localStorage.setItem('age_category', `year_${user.year_group}`);

        navigate('/intro');
        
      } else {
        setErrorMessage(loginResponse.data?.message || 'Invalid response from server.');
        setShowMessage(true);
      }
    } catch (error) {
      console.error('Error during login:', error);
      let specificError = 'Login failed. Please check your credentials.';
      if (error.response?.data) {
        const errorData = error.response.data;
        specificError = errorData.error || errorData.detail || (typeof errorData === 'string' ? errorData : specificError);
      }
      setErrorMessage(specificError);
      setShowMessage(true);
    }
  };

  // --- STYLES: MAGICAL ARCTIC THEME ---
  
  // 1. The "Ice Block" Input Style
  const inputStyle = {
    '& .MuiInputBase-root': { 
      height: '55px',
      // Deep translucent blue background (like looking into deep ice)
      backgroundColor: 'rgba(255, 255, 255, 0.6)', 
      borderRadius: '30px', // Pill shape
      border: '2px solid rgba(255, 255, 255, 0.8)', // Frosty border
      transition: 'all 0.3s ease',
      boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
    },
    '& .MuiInputBase-root:hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      border: '2px solid #81D4FA', // Icy cyan hover
    },
    '& .MuiInputBase-root.Mui-focused': {
       backgroundColor: '#fff',
       border: '2px solid #00BCD4', // Bright cyan focus
       boxShadow: '0 0 15px rgba(0, 188, 212, 0.3)', // Glow effect
    },
    '& input': { 
        padding: '16px 24px',
        color: '#01579B', // Deep Arctic Blue text
        fontWeight: '700',
        fontFamily: "'Nunito', sans-serif", // Rounded font
    },
    '& .MuiInputLabel-root': {
        color: '#0277BD', 
        fontWeight: '600',
        fontFamily: "'Nunito', sans-serif",
        left: '5px' // Adjust for border radius
    },
    '& .MuiInputLabel-root.Mui-focused': {
        color: '#00BCD4',
    }
  };

  return (
    <div style={{
      height: '100vh', 
      width: '100%',
      position: 'relative', 
      backgroundImage: `url(${BACKGROUND_IMAGE_PATH})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center bottom', 
      backgroundRepeat: 'no-repeat',
      fontFamily: "'Nunito', sans-serif", // Apply rounded font globally
    }}>
      {/* Load Google Font for that "Kid Friendly" look */}
      <style>
        {`@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;900&display=swap');`}
      </style>
      
      <div style={{
        position: 'absolute',
        bottom: '30%', // Moved slightly down to ground it      
        right: '26%',         
        width: '100%',
        maxWidth: '420px',
        zIndex: 2,
      }}>
        {showMessage && (
          <MyMessage 
            text={errorMessage} 
            color={'#EF4444'}
            onDismiss={() => setShowMessage(false)}
            className="mb-3 text-center w-100"
          />
        )}

        <form 
          onSubmit={handleSubmit(submission)} 
          style={{
            width: '100%',
            // Glassmorphism - The "Ice Slab" look
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.6), rgba(255, 255, 255, 0.2))',
            borderRadius: '2rem', // Softer corners
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
            padding: '2.5rem',
            backdropFilter: 'blur(12px)', // Blurs the world behind it
            border: '2px solid rgba(255, 255, 255, 0.5)', // Frosty edge
            position: 'relative',
            overflow: 'hidden'
          }}
          noValidate
        >
          {/* Optional: Add a subtle shine effect overlay */}
          <div style={{
            position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 70%)',
            pointerEvents: 'none',
          }} />

          <h1 style={{
            fontSize: '2.5rem',
            fontWeight: '900', // Extra bold and bubbly
            textAlign: 'center',
            color: '#01579B', // Deep Ice Blue
            marginBottom: '0.5rem',
            textShadow: '0px 2px 4px rgba(255,255,255,0.8)'
          }}>
            Welcome Back!
          </h1>
          <p style={{
             textAlign: 'center', 
             color: '#0277BD', 
             marginBottom: '2rem', 
             fontWeight: '600',
             fontSize: '1rem'
          }}>
            Ready for your adventure?
          </p>

          <div style={{ marginBottom: '1.5rem' }}>
            <MyTextField
              label="Email"
              name="email"
              control={control}
              sx={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '2rem' }}>
            <MyPassField
              label="Password"
              name="password"
              control={control}
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={inputStyle} 
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <MyButton
              label="LET'S GO!" 
              type="submit"
              fullWidth
              className="w-100"
              style={{
                // Gradient Button
                background: 'linear-gradient(45deg, #29B6F6 30%, #0288D1 90%)',
                color: 'white',
                padding: '16px',
                borderRadius: '50px', // Fully rounded pill
                fontSize: '1.2rem',
                fontWeight: '800',
                border: 'none',
                textTransform: 'uppercase',
                boxShadow: '0 6px 20px rgba(3, 169, 244, 0.4)', // Colored shadow
                cursor: 'pointer',
                transition: 'transform 0.2s',
                fontFamily: "'Nunito', sans-serif",
              }}
              // Simple hover bounce effect logic (inline for simplicity)
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            />
          </div>

          <div style={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.8rem'
          }}>
            <Link
              to="/register"
              style={{
                color: '#01579B',
                fontSize: '1rem',
                textDecoration: 'none',
                fontWeight: '700'
              }}
            >
              New Explorer? Register here
            </Link>
            
            <Link
              to="/request/password-reset"
              style={{
                color: '#0288D1',
                fontSize: '0.9rem',
                textDecoration: 'none',
                fontWeight: '600'
              }}
            >
              Forgot your password?
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;