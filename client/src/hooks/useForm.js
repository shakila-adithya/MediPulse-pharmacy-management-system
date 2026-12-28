import { useState } from "react";

/** Form values, server-side field errors and saving state. */
export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const field = (name) => ({
    value: values[name],
    error: errors[name],
    onChange: (event) => setValues((previous) => ({ ...previous, [name]: event.target.value })),
  });

  const checkbox = (name) => ({
    checked: values[name],
    onChange: (event) => setValues((previous) => ({ ...previous, [name]: event.target.checked })),
  });

  const handleSubmit = (save) => async (event) => {
    event.preventDefault();
    setErrors({});
    setIsSaving(true);
    try {
      await save(values);
    } catch (error) {
      setErrors(error.fields && Object.keys(error.fields).length ? error.fields : { form: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return { values, setValues, errors, setErrors, isSaving, field, checkbox, handleSubmit };
}
