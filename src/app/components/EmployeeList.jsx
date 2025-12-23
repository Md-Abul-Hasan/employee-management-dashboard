'use client';

import React, { useEffect, useState } from 'react';
import {
    Table,
    Card,
    Row,
    Col,
    Space,
    Button,
    Input,
    Select,
    DatePicker,
    Drawer,
    Form,
    message,
    Popconfirm,
    Avatar,
    Progress,
    Tooltip,
    InputNumber
} from 'antd';
import { PlusOutlined, EditOutlined, InboxOutlined, AppstoreOutlined, TableOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';


import isBetween from 'dayjs/plugin/isBetween';

// Extend dayjs
dayjs.extend(isBetween);

const { RangePicker } = DatePicker;

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);

    const [viewMode, setViewMode] = useState('table'); // 'table' | 'card'

    // Search
    const [searchText, setSearchText] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Filters
    const [filters, setFilters] = useState({
        department: null,
        status: 'active',
        joiningRange: null,
    });

    // Drawer (Add/Edit)
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [form] = Form.useForm();

    /* ================= FETCH ================= */
    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/employees');
            const data = await res.json();
            setEmployees(data);
        } catch {
            message.error('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    /* ================= DEBOUNCE ================= */
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchText.trim().toLowerCase());
        }, 500);
        return () => clearTimeout(timer);
    }, [searchText]);

    /* ================= FILTER LOGIC ================= */
    const filteredEmployees = employees.filter((emp) => {
        // Search
        if (debouncedSearch) {
            const text = `${emp.name} ${emp.department} ${emp.role}`.toLowerCase();
            if (!text.includes(debouncedSearch)) return false;
        }

        // Department
        if (filters.department && emp.department !== filters.department) return false;

        // Status
        const isArchived = !!emp.deletedAt;
        if (filters.status === 'active' && isArchived) return false;
        if (filters.status === 'archived' && !isArchived) return false;

        // Joining Date Range
        if (filters.joiningRange) {
            const joinDate = dayjs(emp.joiningDate);
            const [start, end] = filters.joiningRange;
            if (!joinDate.isBetween(start, end, 'day', '[]')) return false;
        }

        return true;
    });

    /* ================= ADD / EDIT ================= */
    const openAddDrawer = () => {
        setIsEditMode(false);
        setSelectedEmployee(null);
        form.resetFields();
        setDrawerOpen(true);
    };

    const openEditDrawer = (employee) => {
        setIsEditMode(true);
        setSelectedEmployee(employee);
        form.setFieldsValue({
            ...employee,
            joiningDate: employee.joiningDate ? dayjs(employee.joiningDate) : null,
        });
        setDrawerOpen(true);
    };

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                ...values,
                joiningDate: values.joiningDate?.format('YYYY-MM-DD'),
            };

            if (isEditMode) {
                await fetch(`/api/employees?id=${selectedEmployee.id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                message.success('Employee updated');
            } else {
                await fetch('/api/employees', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                message.success('Employee added');
            }

            setDrawerOpen(false);
            fetchEmployees();
        } catch {
            message.error('Save failed');
        }
    };

    /* ================= ARCHIVE ================= */
    const handleArchive = async (employee) => {
        try {
            await fetch(`/api/employees?id=${employee.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ deletedAt: new Date().toISOString() }),
            });
            message.success(`${employee.name} archived`);
            fetchEmployees();
        } catch {
            message.error('Archive failed');
        }
    };

    /* ================= TABLE ================= */
    const columns = [
        { title: 'Name', dataIndex: 'name' },
        { title: 'Department', dataIndex: 'department' },
        { title: 'Role', dataIndex: 'role' },
        { title: 'Joining Date', dataIndex: 'joiningDate' },
        {
            title: 'Performance',
            dataIndex: 'performanceScore',
            render: (score) => <Progress percent={score} size="small" />
        },
        {
            title: 'Actions',
            render: (_, record) => (
                <Space>
                    <Button icon={<EditOutlined />} onClick={() => openEditDrawer(record)}>Edit</Button>
                    <Popconfirm title={`Archive ${record.name}?`} onConfirm={() => handleArchive(record)}>
                        <Button danger icon={<InboxOutlined />}>Archive</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];


    return (
        <div style={{ padding: 24 }}>
            {/* Header */}
            <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                    <h2>Employees</h2>
                </Col>
                <Col>
                    <Space>
                        <Tooltip title={viewMode === 'table' ? 'Card View' : 'Table View'}>
                            <Button
                                icon={viewMode === 'table' ? <AppstoreOutlined /> : <TableOutlined />}
                                onClick={() =>
                                    setViewMode(viewMode === 'table' ? 'card' : 'table')
                                }
                            />
                        </Tooltip>
                        <Button type="primary" icon={<PlusOutlined />} onClick={openAddDrawer}>
                            Add Employee
                        </Button>
                    </Space>
                </Col>
            </Row>

            {/* Filters */}
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                <Col xs={24} md={11}>
                    <Input
                        allowClear
                        placeholder="Search name, role, department"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                </Col>
                <Col xs={24} md={5}>
                    <Select
                        allowClear
                        placeholder="Department"
                        style={{ width: '100%' }}
                        onChange={(v) => setFilters((f) => ({ ...f, department: v }))}
                    >
                        <Select.Option value="HR">HR</Select.Option>
                        <Select.Option value="Engineering">Engineering</Select.Option>
                        <Select.Option value="Sales">Sales</Select.Option>
                    </Select>
                </Col>
                <Col xs={24} md={8}>
                    <RangePicker
                        style={{ width: '100%' }}
                        onChange={(dates) => setFilters((f) => ({ ...f, joiningRange: dates }))}
                    />
                </Col>
            </Row>

            {/* Table or Card */}
            {viewMode === 'table' ? (
                <Table
                    columns={columns}
                    dataSource={filteredEmployees}
                    rowKey="id"
                    loading={loading}
                />
            ) : (
                <Row gutter={[24, 24]}>
                    {filteredEmployees.map((emp) => (
                        <Col xs={24} sm={12} md={8} lg={6} key={emp.id}>
                            <Card
                                hoverable
                                actions={[
                                    <EditOutlined key="edit" onClick={() => openEditDrawer(emp)} />,
                                    <InboxOutlined key="archive" onClick={() => handleArchive(emp)} style={{ color: 'red' }} />,
                                ]}
                            >
                                <Card.Meta
                                    avatar={<Avatar>{emp.name[0]}</Avatar>}
                                    title={emp.name}
                                    description={
                                        <div>
                                            <div>Department: {emp.department}</div>
                                            <div>Role: {emp.role}</div>
                                            <div>Joined: {emp.joiningDate}</div>
                                            <div>
                                                Performance: <Progress percent={emp.performanceScore} size="small" />
                                            </div>
                                        </div>
                                    }
                                />
                            </Card>

                        </Col>
                    ))}
                </Row>
            )}

            {/* Drawer */}
            <Drawer
                title={isEditMode ? 'Edit Employee' : 'Add Employee'}
                size={500}
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                extra={
                    <Space>
                        <Button onClick={() => setDrawerOpen(false)}>Cancel</Button>
                        <Button type="primary" onClick={handleSubmit}>
                            {isEditMode ? 'Update' : 'Add'}
                        </Button>
                    </Space>
                }
            >
                <Form layout="vertical" form={form}>
                    <Form.Item name="name" label="Name" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item name="department" label="Department" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item name="role" label="Role" rules={[{ required: true }]}>
                        <Input />
                    </Form.Item>

                    <Form.Item name="joiningDate" label="Joining Date">
                        <DatePicker style={{ width: '100%' }} />
                    </Form.Item>

                    <Form.Item
                        name="performanceScore"
                        label="Performance Score"
                        rules={[{ required: true, type: 'number', min: 0, max: 100 }]}
                    >
                        <Space.Compact style={{ width: '100%' }}>
                            <InputNumber
                                min={0}
                                max={100}
                                style={{ width: 'calc(100% - 40px)' }} // leave space for the % text
                            />
                            <span style={{ width: 40, textAlign: 'center' }}>%</span>
                        </Space.Compact>
                    </Form.Item>
                </Form>

            </Drawer>
        </div>
    );
};

export default EmployeeList;
