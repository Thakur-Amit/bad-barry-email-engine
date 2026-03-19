import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MyEmailEditor from './components/Editor/EmailEditor';
import Dashboard from './components/Dashboard/Dashboard';
import Settings from './components/Settings/Settings';

function App() {
  return (
    <Router>
      <Routes>
        {/* Seedha Dashboard, no login required */}
        <Route path="/" element={<Dashboard />} />
        
        {/* Seedha Editor */}
        <Route path="/editor" element={<MyEmailEditor />} />

        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}

export default App;