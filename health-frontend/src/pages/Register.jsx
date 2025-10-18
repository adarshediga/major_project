import React, { useState } from "react";

const Register = () => {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");

  const registerPatient = () => {
    alert(`Patient Registered:\nName: ${name}\nAge: ${age}`);
  };

  return (
    <div>
      <h2>Register Patient</h2>
      <input
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        type="number"
        placeholder="Age"
        value={age}
        onChange={(e) => setAge(e.target.value)}
        style={{ marginLeft: "1rem" }}
      />
      <button onClick={registerPatient} style={{ marginLeft: "1rem" }}>
        Register
      </button>
    </div>
  );
};

export default Register;
