import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Input,
  Modal,
  Form,
  message,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import {
  getBuyers,
  addBuyer,
  updateBuyer,
  deleteBuyer,
  getProperties,
} from '../../utils/dataManager';
import { formatDateShort } from '../../utils/formatters';

const { Search } = Input;

const BuyerList = () => {
  const [buyers, setBuyers] = useState([]);
  const [filteredBuyers, setFilteredBuyers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingBuyer, setEditingBuyer] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadBuyers();
  }, []);

  useEffect(() => {
    filterBuyers();
  }, [buyers, searchText]);

  const loadBuyers = () => {
    setLoading(true);
    const buyersData = getBuyers();
    const propertiesData = getProperties();

    const buyersWithProperties = buyersData.map(buyer => {
      const properties = propertiesData.filter(p => p.buyerId === buyer.id);
      return {
        ...buyer,
        propertyCount: properties.length,
      };
    });

    setBuyers(buyersWithProperties);
    setLoading(false);
  };

  const filterBuyers = () => {
    let filtered = [...buyers];

    if (searchText) {
      filtered = filtered.filter(
        buyer =>
          buyer.name.toLowerCase().includes(searchText.toLowerCase()) ||
          buyer.email?.toLowerCase().includes(searchText.toLowerCase()) ||
          buyer.phone?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    setFilteredBuyers(filtered);
  };

  const showModal = (buyer = null) => {
    setEditingBuyer(buyer);
    if (buyer) {
      form.setFieldsValue(buyer);
    } else {
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingBuyer(null);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    try {
      if (editingBuyer) {
        updateBuyer(editingBuyer.id, values);
        message.success('Buyer updated successfully');
      } else {
        addBuyer(values);
        message.success('Buyer added successfully');
      }
      loadBuyers();
      handleCancel();
    } catch (error) {
      message.error('Failed to save buyer');
    }
  };

  const handleDelete = (id, name) => {
    Modal.confirm({
      title: 'Delete Buyer',
      content: `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        deleteBuyer(id);
        message.success('Buyer deleted successfully');
        loadBuyers();
      },
    });
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text) => <strong>{text}</strong>,
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: 150,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      ellipsis: true,
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: 'Properties',
      dataIndex: 'propertyCount',
      key: 'propertyCount',
      width: 100,
      render: (count) => <strong style={{ color: '#1890ff' }}>{count}</strong>,
      sorter: (a, b) => a.propertyCount - b.propertyCount,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 130,
      render: (date) => formatDateShort(date),
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Edit">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => showModal(record)}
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

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
              <UserOutlined /> Buyers
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
              Manage buyer information and contacts
            </p>
          </div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => showModal()}
          >
            Add New Buyer
          </Button>
        </div>

        {/* Summary Card */}
        <Card size="small" style={{ marginBottom: '16px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1890ff' }}>
              {buyers.length}
            </div>
            <div style={{ color: '#8c8c8c' }}>Total Buyers</div>
          </div>
        </Card>

        {/* Search */}
        <Card size="small">
          <Search
            placeholder="Search by name, email, or phone"
            allowClear
            style={{ width: '100%' }}
            prefix={<SearchOutlined />}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </Card>
      </div>

      {/* Buyers Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredBuyers}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} buyers`,
          }}
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editingBuyer ? 'Edit Buyer' : 'Add New Buyer'}
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Full Name"
            name="name"
            rules={[{ required: true, message: 'Please enter buyer name' }]}
          >
            <Input placeholder="Juan Dela Cruz" size="large" />
          </Form.Item>

          <Form.Item
            label="Phone Number"
            name="phone"
            rules={[{ required: true, message: 'Please enter phone number' }]}
          >
            <Input placeholder="+63 917 123 4567" size="large" />
          </Form.Item>

          <Form.Item
            label="Email Address"
            name="email"
            rules={[{ type: 'email', message: 'Please enter a valid email' }]}
          >
            <Input placeholder="email@example.com" size="large" />
          </Form.Item>

          <Form.Item label="Address" name="address">
            <Input placeholder="Complete address" size="large" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" size="large">
                {editingBuyer ? 'Update Buyer' : 'Add Buyer'}
              </Button>
              <Button size="large" onClick={handleCancel}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BuyerList;
