import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AgentsPage } from './pages/AgentsPage';
import { AgentDetailsPage } from './pages/AgentDetailsPage';
import { BlocksPage } from './pages/BlocksPage';
import { BlockDetailsPage } from './pages/BlockDetailsPage';
import { InternetCodesPage } from './pages/InternetCodesPage';

function App() {
  console.log('App rendering');
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="agents" element={<AgentsPage />} />
          <Route path="agents/:id" element={<AgentDetailsPage />} />
          <Route path="blocks" element={<BlocksPage />} />
          <Route path="blocks/:id" element={<BlockDetailsPage />} />
          <Route path="internet-codes" element={<InternetCodesPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
