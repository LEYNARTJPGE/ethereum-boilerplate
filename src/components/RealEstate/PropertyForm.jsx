import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Space,
  message,
  Divider,
  Row,
  Col,
} from 'antd';
import { SaveOutlined, ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons';
import { useHistory, useParams } from 'react-router-dom';
import {
  addProperty,
  updateProperty,
  getPropertyById,
  getBuyers,
  addBuyer,
} from '../../utils/dataManager';

const { Option } = Select;
const { TextArea } = Input;

const PropertyForm = () => {
  const history = useHistory();
  const { id } = useParams();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [buyers, setBuyers] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
  const [showBuyerForm, setShowBuyerForm] = useState(false);
  const [newBuyerForm] = Form.useForm();

  useEffect(() => {
    loadBuyers();
    if (id && id !== 'new') {
      setIsEdit(true);
      loadProperty(id);
    }
  }, [id]);

  const loadBuyers = () => {
    const buyersData = getBuyers();
    setBuyers(buyersData);
  };

  const loadProperty = (propertyId) => {
    const property = getPropertyById(propertyId);
    if (property) {
      form.setFieldsValue(property);
    } else {
      message.error('Property not found');
      history.push('/realestate/properties');
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEdit) {
        updateProperty(id, values);
        message.success('Property updated successfully');
      } else {
        addProperty(values);
        message.success('Property added successfully');
      }
      history.push('/realestate/properties');
    } catch (error) {
      message.error('Failed to save property');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBuyer = async (values) => {
    try {
      const newBuyer = addBuyer(values);
      message.success('Buyer added successfully');
      loadBuyers();
      form.setFieldsValue({ buyerId: newBuyer.id });
      setShowBuyerForm(false);
      newBuyerForm.resetFields();
    } catch (error) {
      message.error('Failed to add buyer');
    }
  };

  const calculateMonthlyAmortization = () => {
    const totalPrice = form.getFieldValue('totalPrice');
    const downPayment = form.getFieldValue('downPayment');
    const termMonths = form.getFieldValue('termMonths');

    if (totalPrice && downPayment && termMonths) {
      const balance = totalPrice - downPayment;
      const monthly = balance / termMonths;
      form.setFieldsValue({ monthlyAmortization: Math.round(monthly) });
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => history.push('/realestate/properties')}
          style={{ marginBottom: '16px' }}
        >
          Back to Properties
        </Button>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
          {isEdit ? 'Edit Property' : 'Add New Property'}
        </h1>
        <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
          {isEdit ? 'Update property information' : 'Enter property details and payment terms'}
        </p>
      </div>

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            status: 'active',
            propertyType: 'House and Lot',
          }}
        >
          <Divider orientation="left">Property Information</Divider>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Property Name"
                name="name"
                rules={[{ required: true, message: 'Please enter property name' }]}
              >
                <Input placeholder="e.g., Sunrise Residences Unit 301" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Property Type"
                name="propertyType"
                rules={[{ required: true, message: 'Please select property type' }]}
              >
                <Select size="large">
                  <Option value="House and Lot">House and Lot</Option>
                  <Option value="Condominium">Condominium</Option>
                  <Option value="Townhouse">Townhouse</Option>
                  <Option value="Lot Only">Lot Only</Option>
                  <Option value="Commercial">Commercial</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Location"
            name="location"
            rules={[{ required: true, message: 'Please enter location' }]}
          >
            <Input placeholder="e.g., Quezon City, Metro Manila" size="large" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
          >
            <TextArea
              rows={3}
              placeholder="Additional property details (optional)"
            />
          </Form.Item>

          <Divider orientation="left">Buyer Information</Divider>

          <Form.Item
            label="Buyer"
            name="buyerId"
            rules={[{ required: true, message: 'Please select a buyer' }]}
          >
            <Select
              size="large"
              placeholder="Select buyer"
              dropdownRender={(menu) => (
                <>
                  {menu}
                  <Divider style={{ margin: '8px 0' }} />
                  <Button
                    type="link"
                    icon={<PlusOutlined />}
                    onClick={() => setShowBuyerForm(!showBuyerForm)}
                    block
                  >
                    Add New Buyer
                  </Button>
                </>
              )}
            >
              {buyers.map((buyer) => (
                <Option key={buyer.id} value={buyer.id}>
                  {buyer.name} - {buyer.phone}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {showBuyerForm && (
            <Card size="small" style={{ marginBottom: '16px', background: '#f5f5f5' }}>
              <Form form={newBuyerForm} layout="vertical" onFinish={handleAddBuyer}>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      label="Buyer Name"
                      name="name"
                      rules={[{ required: true, message: 'Required' }]}
                    >
                      <Input placeholder="Full Name" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item
                      label="Phone"
                      name="phone"
                      rules={[{ required: true, message: 'Required' }]}
                    >
                      <Input placeholder="+63 917 123 4567" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="Email" name="email">
                      <Input placeholder="email@example.com" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="Address" name="address">
                      <Input placeholder="Address" />
                    </Form.Item>
                  </Col>
                </Row>
                <Space>
                  <Button type="primary" htmlType="submit" size="small">
                    Save Buyer
                  </Button>
                  <Button size="small" onClick={() => setShowBuyerForm(false)}>
                    Cancel
                  </Button>
                </Space>
              </Form>
            </Card>
          )}

          <Divider orientation="left">Pricing & Payment Terms</Divider>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Total Price"
                name="totalPrice"
                rules={[{ required: true, message: 'Please enter total price' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  formatter={(value) => `₱ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/₱\s?|(,*)/g, '')}
                  placeholder="0.00"
                  onChange={calculateMonthlyAmortization}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Down Payment"
                name="downPayment"
                rules={[{ required: true, message: 'Please enter down payment' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  formatter={(value) => `₱ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/₱\s?|(,*)/g, '')}
                  placeholder="0.00"
                  onChange={calculateMonthlyAmortization}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Term (Months)"
                name="termMonths"
                rules={[{ required: true, message: 'Please enter term in months' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={1}
                  placeholder="e.g., 60"
                  onChange={calculateMonthlyAmortization}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Monthly Amortization"
                name="monthlyAmortization"
                rules={[{ required: true, message: 'Please enter monthly amortization' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  size="large"
                  min={0}
                  formatter={(value) => `₱ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value.replace(/₱\s?|(,*)/g, '')}
                  placeholder="0.00"
                />
              </Form.Item>
            </Col>
          </Row>

          <Button
            type="link"
            onClick={calculateMonthlyAmortization}
            style={{ marginBottom: '16px' }}
          >
            Calculate Monthly Amortization
          </Button>

          <Form.Item
            label="Status"
            name="status"
            rules={[{ required: true, message: 'Please select status' }]}
          >
            <Select size="large">
              <Option value="active">Active</Option>
              <Option value="completed">Completed</Option>
              <Option value="cancelled">Cancelled</Option>
            </Select>
          </Form.Item>

          <Divider />

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                size="large"
                loading={loading}
              >
                {isEdit ? 'Update Property' : 'Save Property'}
              </Button>
              <Button size="large" onClick={() => history.push('/realestate/properties')}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default PropertyForm;
