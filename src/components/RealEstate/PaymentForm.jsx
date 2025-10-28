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
  DatePicker,
  Row,
  Col,
  Alert,
} from 'antd';
import { SaveOutlined, ArrowLeftOutlined, DollarOutlined } from '@ant-design/icons';
import { useHistory, useLocation } from 'react-router-dom';
import {
  addPayment,
  getProperties,
  getBuyers,
  getPropertyById,
  calculatePropertyBalance,
} from '../../utils/dataManager';
import { formatCurrency } from '../../utils/formatters';

const { Option } = Select;
const { TextArea } = Input;

const PaymentForm = () => {
  const history = useHistory();
  const location = useLocation();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    loadProperties();
    
    // Check if propertyId is passed in URL
    const params = new URLSearchParams(location.search);
    const propertyId = params.get('propertyId');
    if (propertyId) {
      form.setFieldsValue({ propertyId });
      handlePropertyChange(propertyId);
    }
  }, [location]);

  const loadProperties = () => {
    const propertiesData = getProperties();
    const buyersData = getBuyers();
    
    const propertiesWithBuyers = propertiesData.map(property => {
      const buyer = buyersData.find(b => b.id === property.buyerId);
      return {
        ...property,
        buyerName: buyer?.name || 'Unknown',
      };
    });

    setProperties(propertiesWithBuyers);
  };

  const handlePropertyChange = (propertyId) => {
    const property = getPropertyById(propertyId);
    if (property) {
      setSelectedProperty(property);
      const balanceData = calculatePropertyBalance(propertyId);
      setBalance(balanceData);
    }
  };

  const handlePaymentTypeChange = (type) => {
    if (selectedProperty) {
      if (type === 'down_payment') {
        form.setFieldsValue({ amount: selectedProperty.downPayment });
      } else if (type === 'monthly') {
        form.setFieldsValue({ amount: selectedProperty.monthlyAmortization });
      }
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const paymentData = {
        ...values,
        dueDate: values.dueDate.toISOString(),
        paymentDate: values.paymentDate ? values.paymentDate.toISOString() : null,
        status: values.paymentDate ? 'paid' : 'pending',
      };

      addPayment(paymentData);
      message.success('Payment recorded successfully');
      history.push('/realestate/payments');
    } catch (error) {
      message.error('Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => history.push('/realestate/payments')}
          style={{ marginBottom: '16px' }}
        >
          Back to Payments
        </Button>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
          <DollarOutlined /> Record Payment
        </h1>
        <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
          Record a new payment for a property
        </p>
      </div>

      {balance && (
        <Alert
          message="Property Balance Information"
          description={
            <div>
              <Row gutter={16}>
                <Col span={8}>
                  <strong>Total Price:</strong> {formatCurrency(balance.totalPrice)}
                </Col>
                <Col span={8}>
                  <strong>Total Paid:</strong> {formatCurrency(balance.totalPaid)}
                </Col>
                <Col span={8}>
                  <strong>Balance:</strong>{' '}
                  <span style={{ color: balance.balance > 0 ? '#ff4d4f' : '#52c41a' }}>
                    {formatCurrency(balance.balance)}
                  </span>
                </Col>
              </Row>
            </div>
          }
          type="info"
          showIcon
          style={{ marginBottom: '24px' }}
        />
      )}

      <Card>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            type: 'monthly',
            status: 'pending',
          }}
        >
          <Divider orientation="left">Payment Details</Divider>

          <Form.Item
            label="Property"
            name="propertyId"
            rules={[{ required: true, message: 'Please select a property' }]}
          >
            <Select
              size="large"
              placeholder="Select property"
              onChange={handlePropertyChange}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              {properties.map((property) => (
                <Option key={property.id} value={property.id}>
                  {property.name} - {property.buyerName}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Payment Type"
                name="type"
                rules={[{ required: true, message: 'Please select payment type' }]}
              >
                <Select size="large" onChange={handlePaymentTypeChange}>
                  <Option value="down_payment">Down Payment</Option>
                  <Option value="monthly">Monthly Amortization</Option>
                  <Option value="partial">Partial Payment</Option>
                  <Option value="full">Full Payment</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Amount"
                name="amount"
                rules={[{ required: true, message: 'Please enter amount' }]}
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

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Due Date"
                name="dueDate"
                rules={[{ required: true, message: 'Please select due date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  size="large"
                  format="MMMM DD, YYYY"
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                label="Payment Date (if already paid)"
                name="paymentDate"
              >
                <DatePicker
                  style={{ width: '100%' }}
                  size="large"
                  format="MMMM DD, YYYY"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Notes" name="notes">
            <TextArea
              rows={3}
              placeholder="Additional notes or remarks (optional)"
            />
          </Form.Item>

          <Alert
            message="Payment Status"
            description="If you enter a payment date, the payment will be marked as 'Paid'. Otherwise, it will be marked as 'Pending'."
            type="info"
            showIcon
            style={{ marginBottom: '16px' }}
          />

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
                Record Payment
              </Button>
              <Button size="large" onClick={() => history.push('/realestate/payments')}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default PaymentForm;
