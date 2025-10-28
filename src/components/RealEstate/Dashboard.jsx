import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Button, Space, Progress } from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useHistory } from 'react-router-dom';
import {
  getDashboardStats,
  getProperties,
  getPayments,
  getBuyers,
  calculatePropertyBalance,
  getPaymentStatus,
} from '../../utils/dataManager';
import { formatCurrency, formatDateShort, getStatusBadge } from '../../utils/formatters';

const Dashboard = () => {
  const history = useHistory();
  const [stats, setStats] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [propertiesWithBalance, setPropertiesWithBalance] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const dashboardStats = getDashboardStats();
    setStats(dashboardStats);

    // Get recent payments
    const payments = getPayments();
    const properties = getProperties();
    const buyers = getBuyers();

    const paymentsWithDetails = payments
      .map(payment => {
        const property = properties.find(p => p.id === payment.propertyId);
        const buyer = property ? buyers.find(b => b.id === property.buyerId) : null;
        const status = getPaymentStatus(payment.dueDate, payment.status === 'paid');
        
        return {
          ...payment,
          propertyName: property?.name || 'Unknown',
          buyerName: buyer?.name || 'Unknown',
          statusDisplay: status,
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    setRecentPayments(paymentsWithDetails);

    // Get properties with balance info
    const propertiesData = properties.map(property => {
      const buyer = buyers.find(b => b.id === property.buyerId);
      const balance = calculatePropertyBalance(property.id);
      
      return {
        ...property,
        buyerName: buyer?.name || 'Unknown',
        ...balance,
      };
    }).slice(0, 5);

    setPropertiesWithBalance(propertiesData);
  };

  const paymentColumns = [
    {
      title: 'Property',
      dataIndex: 'propertyName',
      key: 'propertyName',
      ellipsis: true,
    },
    {
      title: 'Buyer',
      dataIndex: 'buyerName',
      key: 'buyerName',
      ellipsis: true,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={type === 'down_payment' ? 'blue' : 'green'}>
          {type === 'down_payment' ? 'Down Payment' : 'Monthly'}
        </Tag>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => <strong>{formatCurrency(amount)}</strong>,
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date) => formatDateShort(date),
    },
    {
      title: 'Status',
      dataIndex: 'statusDisplay',
      key: 'statusDisplay',
      render: (status) => {
        const badge = getStatusBadge(status);
        return <Tag color={badge.color}>{badge.text}</Tag>;
      },
    },
  ];

  const propertyColumns = [
    {
      title: 'Property',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
    },
    {
      title: 'Buyer',
      dataIndex: 'buyerName',
      key: 'buyerName',
      ellipsis: true,
    },
    {
      title: 'Total Price',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      render: (price) => formatCurrency(price),
    },
    {
      title: 'Paid',
      dataIndex: 'totalPaid',
      key: 'totalPaid',
      render: (paid) => formatCurrency(paid),
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (balance) => <strong style={{ color: balance > 0 ? '#ff4d4f' : '#52c41a' }}>{formatCurrency(balance)}</strong>,
    },
    {
      title: 'Progress',
      dataIndex: 'percentagePaid',
      key: 'percentagePaid',
      render: (percentage) => (
        <Progress
          percent={parseFloat(percentage.toFixed(2))}
          size="small"
          status={percentage === 100 ? 'success' : 'active'}
        />
      ),
    },
  ];

  if (!stats) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
            Real Estate Payment Dashboard
          </h1>
          <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
            Monitor properties, payments, and financial overview
          </p>
        </div>
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => history.push('/realestate/properties/new')}
          >
            Add Property
          </Button>
          <Button
            type="default"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => history.push('/realestate/payments/new')}
          >
            Record Payment
          </Button>
        </Space>
      </div>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="Total Properties"
              value={stats.totalProperties}
              prefix={<HomeOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
              {stats.activeProperties} active
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="Total Buyers"
              value={stats.totalBuyers}
              prefix={<UserOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
              Registered clients
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="Total Revenue"
              value={stats.totalRevenue}
              prefix={<DollarOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
              formatter={(value) => formatCurrency(value)}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
              From {stats.totalPayments} payments
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card hoverable>
            <Statistic
              title="Pending Payments"
              value={stats.pendingPayments}
              prefix={<ClockCircleOutlined style={{ color: '#ff7a45' }} />}
              valueStyle={{ color: '#ff7a45' }}
            />
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#f5222d' }}>
              {stats.overduePayments} overdue
            </div>
          </Card>
        </Col>
      </Row>

      {/* Alert Cards */}
      {stats.overduePayments > 0 && (
        <Card
          style={{ marginBottom: '24px', borderLeft: '4px solid #f5222d' }}
          bodyStyle={{ padding: '16px' }}
        >
          <Space>
            <WarningOutlined style={{ fontSize: '24px', color: '#f5222d' }} />
            <div>
              <strong style={{ color: '#f5222d' }}>Attention Required!</strong>
              <div style={{ color: '#8c8c8c' }}>
                You have {stats.overduePayments} overdue payment{stats.overduePayments > 1 ? 's' : ''} that need immediate attention.
              </div>
            </div>
          </Space>
        </Card>
      )}

      {/* Recent Payments */}
      <Card
        title={
          <Space>
            <CheckCircleOutlined style={{ color: '#1890ff' }} />
            <span>Recent Payments</span>
          </Space>
        }
        extra={
          <Button type="link" onClick={() => history.push('/realestate/payments')}>
            View All
          </Button>
        }
        style={{ marginBottom: '24px' }}
      >
        <Table
          columns={paymentColumns}
          dataSource={recentPayments}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* Properties Overview */}
      <Card
        title={
          <Space>
            <HomeOutlined style={{ color: '#1890ff' }} />
            <span>Properties Overview</span>
          </Space>
        }
        extra={
          <Button type="link" onClick={() => history.push('/realestate/properties')}>
            View All
          </Button>
        }
      >
        <Table
          columns={propertyColumns}
          dataSource={propertiesWithBalance}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
};

export default Dashboard;
