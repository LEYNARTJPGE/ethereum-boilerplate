import React, { useState, useEffect } from 'react';
import {
  Card,
  Descriptions,
  Button,
  Space,
  Tag,
  Table,
  Progress,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  ArrowLeftOutlined,
  EditOutlined,
  DollarOutlined,
  PlusOutlined,
  HomeOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useHistory, useParams } from 'react-router-dom';
import {
  getPropertyById,
  getBuyerById,
  getPaymentsByPropertyId,
  calculatePropertyBalance,
  getPaymentStatus,
} from '../../utils/dataManager';
import { formatCurrency, formatDateShort, getStatusBadge } from '../../utils/formatters';

const PropertyDetails = () => {
  const history = useHistory();
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [buyer, setBuyer] = useState(null);
  const [payments, setPayments] = useState([]);
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    if (id) {
      loadPropertyDetails();
    }
  }, [id]);

  const loadPropertyDetails = () => {
    const propertyData = getPropertyById(id);
    if (propertyData) {
      setProperty(propertyData);
      
      const buyerData = getBuyerById(propertyData.buyerId);
      setBuyer(buyerData);

      const paymentsData = getPaymentsByPropertyId(id);
      const paymentsWithStatus = paymentsData.map(payment => ({
        ...payment,
        statusDisplay: getPaymentStatus(payment.dueDate, payment.status === 'paid'),
      }));
      setPayments(paymentsWithStatus);

      const balanceData = calculatePropertyBalance(id);
      setBalance(balanceData);
    }
  };

  const paymentColumns = [
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag color={type === 'down_payment' ? 'blue' : 'green'}>
          {type === 'down_payment' ? 'Down Payment' : 'Monthly Amortization'}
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
      title: 'Payment Date',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      render: (date) => date ? formatDateShort(date) : '-',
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
    {
      title: 'Notes',
      dataIndex: 'notes',
      key: 'notes',
      ellipsis: true,
    },
  ];

  if (!property || !balance) {
    return <div style={{ padding: '24px' }}>Loading...</div>;
  }

  const statusBadge = getStatusBadge(property.status);

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => history.push('/realestate/properties')}
          style={{ marginBottom: '16px' }}
        >
          Back to Properties
        </Button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
              <HomeOutlined /> {property.name}
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
              {property.location}
            </p>
          </div>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => history.push(`/realestate/payments/new?propertyId=${id}`)}
            >
              Record Payment
            </Button>
            <Button
              icon={<EditOutlined />}
              onClick={() => history.push(`/realestate/properties/edit/${id}`)}
            >
              Edit Property
            </Button>
          </Space>
        </div>
      </div>

      {/* Financial Summary */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Price"
              value={balance.totalPrice}
              prefix="₱"
              valueStyle={{ color: '#1890ff' }}
              formatter={(value) => formatCurrency(value).replace('₱', '')}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Paid"
              value={balance.totalPaid}
              prefix="₱"
              valueStyle={{ color: '#52c41a' }}
              formatter={(value) => formatCurrency(value).replace('₱', '')}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Balance"
              value={balance.balance}
              prefix="₱"
              valueStyle={{ color: balance.balance > 0 ? '#ff4d4f' : '#52c41a' }}
              formatter={(value) => formatCurrency(value).replace('₱', '')}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Progress"
              value={balance.percentagePaid}
              suffix="%"
              valueStyle={{ color: '#faad14' }}
              precision={2}
            />
            <Progress
              percent={parseFloat(balance.percentagePaid.toFixed(2))}
              size="small"
              status={balance.percentagePaid === 100 ? 'success' : 'active'}
              style={{ marginTop: '8px' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Property Information */}
      <Card title="Property Information" style={{ marginBottom: '24px' }}>
        <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
          <Descriptions.Item label="Property Name">{property.name}</Descriptions.Item>
          <Descriptions.Item label="Property Type">{property.propertyType || 'N/A'}</Descriptions.Item>
          <Descriptions.Item label="Location" span={2}>{property.location}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusBadge.color}>{statusBadge.text}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Created">
            {formatDateShort(property.createdAt)}
          </Descriptions.Item>
          {property.description && (
            <Descriptions.Item label="Description" span={2}>
              {property.description}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      {/* Buyer Information */}
      {buyer && (
        <Card
          title={
            <Space>
              <UserOutlined />
              <span>Buyer Information</span>
            </Space>
          }
          style={{ marginBottom: '24px' }}
        >
          <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
            <Descriptions.Item label="Name">{buyer.name}</Descriptions.Item>
            <Descriptions.Item label="Phone">{buyer.phone}</Descriptions.Item>
            <Descriptions.Item label="Email">{buyer.email || 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Address">{buyer.address || 'N/A'}</Descriptions.Item>
          </Descriptions>
        </Card>
      )}

      {/* Payment Terms */}
      <Card
        title={
          <Space>
            <DollarOutlined />
            <span>Payment Terms</span>
          </Space>
        }
        style={{ marginBottom: '24px' }}
      >
        <Descriptions bordered column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="Total Price">
            <strong>{formatCurrency(property.totalPrice)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Down Payment">
            <strong>{formatCurrency(property.downPayment)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Balance to Finance">
            <strong>{formatCurrency(property.totalPrice - property.downPayment)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Monthly Amortization">
            <strong>{formatCurrency(property.monthlyAmortization)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Term">
            <strong>{property.termMonths} months</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Total Payments">
            <strong>{payments.length}</strong>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Payment History */}
      <Card
        title="Payment History"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => history.push(`/realestate/payments/new?propertyId=${id}`)}
          >
            Add Payment
          </Button>
        }
      >
        <Table
          columns={paymentColumns}
          dataSource={payments}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showTotal: (total) => `Total ${total} payments`,
          }}
        />
      </Card>
    </div>
  );
};

export default PropertyDetails;
