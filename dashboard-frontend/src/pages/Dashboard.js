import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, CardBody, Spinner, Alert, Badge } from 'react-bootstrap';
import { adminAPI } from '../services/api';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const StatCard = ({ title, value, icon, color = 'primary' }) => (
  <Card className="h-100">
    <CardBody>
      <div className="d-flex align-items-center mb-3">
        <div className={`bg-${color} text-white rounded p-2 me-3`}>
          <i className={`bi ${icon}`}></i>
        </div>
        <h6 className="mb-0">{title}</h6>
      </div>
      <h2 className={`text-${color}`}>{value}</h2>
    </CardBody>
  </Card>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await adminAPI.getStats();
        setStats(response.data);
      } catch (err) {
        console.error('Error fetching stats:', err);
        setError('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Sample data for charts (in real app, this would come from API)
  const dailyChatsData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Chats',
        data: [12, 19, 3, 5, 2, 3, 8],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1,
      },
      {
        label: 'Messages',
        data: [45, 67, 23, 34, 18, 25, 42],
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        tension: 0.1,
      },
    ],
  };

  const monthlyChatsData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        data: [300, 450, 200, 350, 280, 420],
        backgroundColor: [
          '#FF6384',
          '#36A2EB',
          '#FFCE56',
          '#4BC0C0',
          '#9966FF',
          '#FF9F40',
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  if (loading) {
    return (
      <Container fluid className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (error) {
    return (
      <Container fluid>
        <Alert variant="danger">
          <Alert.Heading>Error</Alert.Heading>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container fluid>
      <h2 className="mb-4">Dashboard Overview</h2>
      
      {/* Analytics Cards - 12 Grid */}
      <Row className="mb-4">
        <Col xs={12} sm={6} md={3} className="mb-3">
          <StatCard
            title="Number of Websites"
            value="01"
            icon="bi-globe"
            color="primary"
          />
        </Col>
        <Col xs={12} sm={6} md={3} className="mb-3">
          <StatCard
            title="Number of Chats"
            value={stats?.totalChats || 0}
            icon="bi-chat-dots"
            color="success"
          />
        </Col>
        <Col xs={12} sm={6} md={3} className="mb-3">
          <StatCard
            title="Number of Messages"
            value={stats?.totalMessages || 0}
            icon="bi-envelope"
            color="info"
          />
        </Col>
        <Col xs={12} sm={6} md={3} className="mb-3">
          <StatCard
            title="Number of Live Agents"
            value="3"
            icon="bi-person-badge"
            color="warning"
          />
        </Col>
      </Row>

      {/* Charts Section */}
      <Row className="mb-4">
        {/* Line Chart - 8 Grid */}
        <Col xs={12} md={8} className="mb-3">
          <Card>
            <CardBody>
              <h5 className="mb-3">Daily Chats & Messages</h5>
              <div style={{ height: '300px' }}>
                <Line data={dailyChatsData} options={chartOptions} />
              </div>
            </CardBody>
          </Card>
        </Col>
        
        {/* Doughnut Chart - 4 Grid */}
        <Col xs={12} md={4} className="mb-3">
          <Card>
            <CardBody>
              <h5 className="mb-3">Monthly Chats Distribution</h5>
              <div style={{ height: '300px' }}>
                <Doughnut data={monthlyChatsData} options={doughnutOptions} />
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>

      {/* Latest Features Banner */}
      <Row>
        <Col xs={12}>
          <Card className="border-0" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardBody className="text-white">
              <Row className="align-items-center">
                <Col md={8}>
                  <h4 className="mb-2">
                    <i className="bi bi-star-fill me-2"></i>
                    Latest Features
                  </h4>
                  <p className="mb-3">
                    Discover our newest chatbot capabilities and integrations. Stay ahead with cutting-edge AI technology.
                  </p>
                  <div className="d-flex flex-wrap gap-2">
                    <Badge bg="light" text="dark" className="px-3 py-2">
                      <i className="bi bi-whatsapp me-1"></i>
                      WhatsApp Integration
                    </Badge>
                    <Badge bg="light" text="dark" className="px-3 py-2">
                      <i className="bi bi-robot me-1"></i>
                      AI-Powered Responses
                    </Badge>
                    <Badge bg="light" text="dark" className="px-3 py-2">
                      <i className="bi bi-graph-up me-1"></i>
                      Advanced Analytics
                    </Badge>
                    <Badge bg="light" text="dark" className="px-3 py-2">
                      <i className="bi bi-shield-check me-1"></i>
                      Enhanced Security
                    </Badge>
                  </div>
                </Col>
                <Col md={4} className="text-center">
                  <i className="bi bi-rocket-takeoff" style={{ fontSize: '4rem', opacity: 0.8 }}></i>
                </Col>
              </Row>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
