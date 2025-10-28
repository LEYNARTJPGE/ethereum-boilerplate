import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Modal,
  message,
  Progress,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import { useHistory } from 'react-router-dom';
import {
  getProperties,
  getBuyers,
  deleteProperty,
  calculatePropertyBalance,
} from '../../utils/dataManager';
import { formatCurrency, getStatusBadge } from '../../utils/formatters';

const { Search } = Input;
const { Option } = Select;

const PropertyList = () => {
  const history = useHistory();
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [properties, searchText, statusFilter]);

  const loadProperties = () => {
    setLoading(true);
    const propertiesData = getProperties();
    const buyersData = getBuyers();
    
    const propertiesWithDetails = propertiesData.map(property => {
      const buyer = buyersData.find(b => b.id === property.buyerId);
      const balance = calculatePropertyBalance(property.id);
      
      return {
        ...property,
        buyerName: buyer?.name || 'Unknown',
        buyerPhone: buyer?.phone || 'N/A',
        ...balance,
      };
    });

    setProperties(propertiesWithDetails);
    setBuyers(buyersData);
    setLoading(false);
  };

  const filterProperties = () => {
    let filtered = [...properties];

    if (searchText) {
      filtered = filtered.filter(
        property =>
          property.name.toLowerCase().includes(searchText.toLowerCase()) ||
          property.location.toLowerCase().includes(searchText.toLowerCase()) ||
          property.buyerName.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(property => property.status === statusFilter);
    }

    setFilteredProperties(filtered);
  };

  const handleDelete = (id, name) => {
    Modal.confirm({
      title: 'Delete Property',
      content: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        deleteProperty(id);
        message.success('Property deleted successfully');
        loadProperties();
      },
    });
  };

  const columns = [
    {
      title: 'Property Name',
      dataIndex: 'name',
      key: 'name',
      fixed: 'left',
      width: 200,
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 'bold', color: '#1890ff' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
            {record.propertyType || 'N/A'}
          </div>
        </div>
      ),
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
      width: 180,
      ellipsis: true,
    },
    {
      title: 'Buyer',
      dataIndex: 'buyerName',
      key: 'buyerName',
      width: 150,
      render: (text, record) => (
        <div>
          <div>{text}</div>
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
            {record.buyerPhone}
          </div>
        </div>
      ),
    },
    {
      title: 'Total Price',
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      width: 130,
      render: (price) => <strong>{formatCurrency(price)}</strong>,
      sorter: (a, b) => a.totalPrice - b.totalPrice,
    },
    {
      title: 'Down Payment',
      dataIndex: 'downPayment',
      key: 'downPayment',
      width: 130,
      render: (amount) => formatCurrency(amount),
    },
    {
      title: 'Monthly',
      dataIndex: 'monthlyAmortization',
      key: 'monthlyAmortization',
      width: 120,
      render: (amount) => formatCurrency(amount),
    },
    {
      title: 'Term',
      dataIndex: 'termMonths',
      key: 'termMonths',
      width: 80,
      render: (months) => `${months} mos`,
    },
    {
      title: 'Payment Progress',
      key: 'progress',
      width: 180,
      render: (_, record) => (
        <div>
          <Progress
            percent={parseFloat(record.percentagePaid.toFixed(2))}
            size="small"
            status={record.percentagePaid === 100 ? 'success' : 'active'}
          />
          <div style={{ fontSize: '12px', marginTop: '4px' }}>
            <span style={{ color: '#52c41a' }}>{formatCurrency(record.totalPaid)}</span>
            {' / '}
            <span>{formatCurrency(record.totalPrice)}</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      width: 130,
      render: (balance) => (
        <strong style={{ color: balance > 0 ? '#ff4d4f' : '#52c41a' }}>
          {formatCurrency(balance)}
        </strong>
      ),
      sorter: (a, b) => a.balance - b.balance,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => {
        const badge = getStatusBadge(status);
        return <Tag color={badge.color}>{badge.text}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => history.push(`/realestate/properties/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="Edit">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => history.push(`/realestate/properties/edit/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.id, record.name)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const summaryData = {
    totalProperties: properties.length,
    totalValue: properties.reduce((sum, p) => sum + p.totalPrice, 0),
    totalCollected: properties.reduce((sum, p) => sum + p.totalPaid, 0),
    totalBalance: properties.reduce((sum, p) => sum + p.balance, 0),
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
              <HomeOutlined /> Properties
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
              Manage all real estate properties and their payment status
            </p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => history.push('/realestate/properties/new')}
          >
            Add New Property
          </Button>
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                {summaryData.totalProperties}
              </div>
              <div style={{ color: '#8c8c8c' }}>Total Properties</div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#52c41a' }}>
                {formatCurrency(summaryData.totalValue)}
              </div>
              <div style={{ color: '#8c8c8c' }}>Total Value</div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#faad14' }}>
                {formatCurrency(summaryData.totalCollected)}
              </div>
              <div style={{ color: '#8c8c8c' }}>Total Collected</div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ff4d4f' }}>
                {formatCurrency(summaryData.totalBalance)}
              </div>
              <div style={{ color: '#8c8c8c' }}>Total Balance</div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card size="small">
          <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
            <Search
              placeholder="Search by property name, location, or buyer"
              allowClear
              style={{ width: 400 }}
              prefix={<SearchOutlined />}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Space>
              <span>Status:</span>
              <Select
                value={statusFilter}
                style={{ width: 120 }}
                onChange={setStatusFilter}
              >
                <Option value="all">All</Option>
                <Option value="active">Active</Option>
                <Option value="completed">Completed</Option>
                <Option value="cancelled">Cancelled</Option>
              </Select>
            </Space>
          </Space>
        </Card>
      </div>

      {/* Properties Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredProperties}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1500 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} properties`,
          }}
        />
      </Card>
    </div>
  );
};

export default PropertyList;
