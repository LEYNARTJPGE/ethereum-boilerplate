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
  DatePicker,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  SearchOutlined,
  DollarOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { useHistory } from 'react-router-dom';
import {
  getPayments,
  getProperties,
  getBuyers,
  deletePayment,
  updatePayment,
  getPaymentStatus,
  exportToCSV,
} from '../../utils/dataManager';
import { formatCurrency, formatDateShort, getStatusBadge, getDaysUntilDue } from '../../utils/formatters';

const { Search } = Input;
const { Option } = Select;

const PaymentList = () => {
  const history = useHistory();
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    loadPayments();
  }, []);

  useEffect(() => {
    filterPayments();
  }, [payments, searchText, statusFilter, typeFilter]);

  const loadPayments = () => {
    setLoading(true);
    const paymentsData = getPayments();
    const propertiesData = getProperties();
    const buyersData = getBuyers();

    const paymentsWithDetails = paymentsData.map(payment => {
      const property = propertiesData.find(p => p.id === payment.propertyId);
      const buyer = property ? buyersData.find(b => b.id === property.buyerId) : null;
      const status = getPaymentStatus(payment.dueDate, payment.status === 'paid');
      const daysUntilDue = getDaysUntilDue(payment.dueDate);

      return {
        ...payment,
        propertyName: property?.name || 'Unknown',
        buyerName: buyer?.name || 'Unknown',
        statusDisplay: status,
        daysUntilDue,
      };
    });

    setPayments(paymentsWithDetails);
    setLoading(false);
  };

  const filterPayments = () => {
    let filtered = [...payments];

    if (searchText) {
      filtered = filtered.filter(
        payment =>
          payment.propertyName.toLowerCase().includes(searchText.toLowerCase()) ||
          payment.buyerName.toLowerCase().includes(searchText.toLowerCase()) ||
          payment.notes?.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(payment => payment.statusDisplay === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(payment => payment.type === typeFilter);
    }

    // Sort by due date (most recent first)
    filtered.sort((a, b) => new Date(b.dueDate) - new Date(a.dueDate));

    setFilteredPayments(filtered);
  };

  const handleMarkAsPaid = (payment) => {
    Modal.confirm({
      title: 'Mark Payment as Paid',
      content: `Mark payment of ${formatCurrency(payment.amount)} as paid?`,
      okText: 'Mark as Paid',
      cancelText: 'Cancel',
      onOk: () => {
        updatePayment(payment.id, {
          status: 'paid',
          paymentDate: new Date().toISOString(),
        });
        message.success('Payment marked as paid');
        loadPayments();
      },
    });
  };

  const handleDelete = (id, amount) => {
    Modal.confirm({
      title: 'Delete Payment',
      content: `Are you sure you want to delete this payment of ${formatCurrency(amount)}? This action cannot be undone.`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => {
        deletePayment(id);
        message.success('Payment deleted successfully');
        loadPayments();
      },
    });
  };

  const handleExport = () => {
    const exportData = filteredPayments.map(payment => ({
      Property: payment.propertyName,
      Buyer: payment.buyerName,
      Type: payment.type === 'down_payment' ? 'Down Payment' : 'Monthly',
      Amount: payment.amount,
      DueDate: formatDateShort(payment.dueDate),
      PaymentDate: payment.paymentDate ? formatDateShort(payment.paymentDate) : 'N/A',
      Status: payment.statusDisplay,
      Notes: payment.notes || '',
    }));
    exportToCSV(exportData, 'payments');
    message.success('Payments exported successfully');
  };

  const columns = [
    {
      title: 'Property',
      dataIndex: 'propertyName',
      key: 'propertyName',
      width: 200,
      ellipsis: true,
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
            {record.buyerName}
          </div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 140,
      render: (type) => (
        <Tag color={type === 'down_payment' ? 'blue' : type === 'monthly' ? 'green' : 'orange'}>
          {type === 'down_payment' ? 'Down Payment' : type === 'monthly' ? 'Monthly' : type.toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 130,
      render: (amount) => <strong>{formatCurrency(amount)}</strong>,
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 130,
      render: (date, record) => (
        <div>
          <div>{formatDateShort(date)}</div>
          {record.statusDisplay !== 'paid' && record.daysUntilDue !== null && (
            <div style={{ fontSize: '12px', color: record.daysUntilDue < 0 ? '#f5222d' : '#8c8c8c' }}>
              {record.daysUntilDue < 0
                ? `${Math.abs(record.daysUntilDue)} days overdue`
                : record.daysUntilDue === 0
                ? 'Due today'
                : `${record.daysUntilDue} days left`}
            </div>
          )}
        </div>
      ),
      sorter: (a, b) => new Date(a.dueDate) - new Date(b.dueDate),
    },
    {
      title: 'Payment Date',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      width: 130,
      render: (date) => (date ? formatDateShort(date) : '-'),
    },
    {
      title: 'Status',
      dataIndex: 'statusDisplay',
      key: 'statusDisplay',
      width: 110,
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
    {
      title: 'Actions',
      key: 'actions',
      fixed: 'right',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          {record.statusDisplay !== 'paid' && (
            <Tooltip title="Mark as Paid">
              <Button
                type="link"
                icon={<CheckCircleOutlined />}
                onClick={() => handleMarkAsPaid(record)}
                style={{ color: '#52c41a' }}
              />
            </Tooltip>
          )}
          <Tooltip title="Delete">
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(record.id, record.amount)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const summaryData = {
    totalPayments: payments.length,
    totalAmount: payments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
    paidAmount: payments.filter(p => p.statusDisplay === 'paid').reduce((sum, p) => sum + parseFloat(p.amount), 0),
    pendingAmount: payments.filter(p => p.statusDisplay !== 'paid').reduce((sum, p) => sum + parseFloat(p.amount), 0),
    overdueCount: payments.filter(p => p.statusDisplay === 'overdue').length,
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', color: '#1890ff' }}>
              <DollarOutlined /> Payments
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#8c8c8c' }}>
              Track and manage all property payments
            </p>
          </div>
          <Space>
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              Export CSV
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={() => history.push('/realestate/payments/new')}
            >
              Record Payment
            </Button>
          </Space>
        </div>

        {/* Summary Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                {summaryData.totalPayments}
              </div>
              <div style={{ color: '#8c8c8c' }}>Total Payments</div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#52c41a' }}>
                {formatCurrency(summaryData.paidAmount)}
              </div>
              <div style={{ color: '#8c8c8c' }}>Paid Amount</div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#faad14' }}>
                {formatCurrency(summaryData.pendingAmount)}
              </div>
              <div style={{ color: '#8c8c8c' }}>Pending Amount</div>
            </div>
          </Card>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ff4d4f' }}>
                {summaryData.overdueCount}
              </div>
              <div style={{ color: '#8c8c8c' }}>Overdue Payments</div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card size="small">
          <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
            <Search
              placeholder="Search by property, buyer, or notes"
              allowClear
              style={{ width: 400 }}
              prefix={<SearchOutlined />}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Space>
              <span>Type:</span>
              <Select value={typeFilter} style={{ width: 150 }} onChange={setTypeFilter}>
                <Option value="all">All Types</Option>
                <Option value="down_payment">Down Payment</Option>
                <Option value="monthly">Monthly</Option>
                <Option value="partial">Partial</Option>
                <Option value="full">Full</Option>
              </Select>
              <span>Status:</span>
              <Select value={statusFilter} style={{ width: 120 }} onChange={setStatusFilter}>
                <Option value="all">All</Option>
                <Option value="paid">Paid</Option>
                <Option value="pending">Pending</Option>
                <Option value="due-soon">Due Soon</Option>
                <Option value="overdue">Overdue</Option>
              </Select>
            </Space>
          </Space>
        </Card>
      </div>

      {/* Payments Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredPayments}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} payments`,
          }}
        />
      </Card>
    </div>
  );
};

export default PaymentList;
