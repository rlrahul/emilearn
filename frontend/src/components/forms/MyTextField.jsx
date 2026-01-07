import * as React from 'react';
import '../../App.css'
import TextField from '@mui/material/TextField';
import {Controller} from 'react-hook-form'
import PropTypes from 'prop-types';

export default function MyTextField(props) {
 const { label, name, control, sx, rest } = props;
  
  if (!control) {
    console.error(`MyTextField: 'control' prop is required for field "${name}"`);
    return null;
  }

  return (
     <Controller
        name={name}
        control={control}
        defaultValue=""
        fullWidth
        render={({
            field:{onChange, value}, 
            fieldState:{error},
            formState,
        }) => (
          <TextField
          id={`field-${name}`}
          onChange={onChange}
          value={value ?? ''}
          label={label}
          variant="outlined"
          fullWidth
          error={!!error}
          helperText={error?.message}
          className="myForm"
          sx={{
            '& .MuiInputBase-root': {
              height: '70px', // Adjust height here
              fontSize: '1rem',
            },
            '& input': {
              padding: '30.5px 30px', // Controls internal padding
            },
            '& .MuiInputLabel-root': {
              fontSize: '1rem',
            },
            ...sx, // Allow override from parent
          }}
          {...rest}
        />
        )}
     />
  );
}

MyTextField.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired
};