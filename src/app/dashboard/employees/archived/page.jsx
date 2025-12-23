

'use client';

import React, { useState, useEffect } from 'react';
import { Table, Space, Button, Avatar, Progress, message, Modal, Typography } from 'antd';
import { UndoOutlined, DeleteOutlined } from '@ant-design/icons';
import Link from 'next/link';
import DashboardMasterLayout from '@/Layouts/DashboadMasterLayout';

const { Title } = Typography;

const ArchivedEmployees = () => {
    const [archived, setArchived] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchArchived = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/employees?status=archived');
            const data = await res.json();
            setArchived(data);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchArchived();
    }, []);

    const handleRestore = async (employee) => {
        await fetch(`/api/employees?id=${employee.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deletedAt: null }),
        });

        message.success('Employee restored');
        fetchArchived();
    };

    const handlePermanentDelete = (employee) => {
        Modal.confirm({
            title: 'Permanently Delete',
            content: `This will delete ${employee.name} forever. Continue?`,
            okText: 'Yes, Delete Forever',
            okType: 'danger',
            onOk: async () => {
                try {
                    await fetch(`/api/employees?id=${employee.id}`, { method: 'DELETE' });
                    message.success(`${employee.name} permanently deleted`);
                    fetchArchived();
                } catch (error) {
                    message.error('Delete failed');
                }
            },
        });
    };

    const columns = [
        {
            title: 'Name',
            dataIndex: 'name',
            key: 'name',
            render: (text) => (
                <Space>
                    <Avatar style={{ backgroundColor: '#f56a00' }}>{text[0]}</Avatar>
                    <strong>{text}</strong>
                </Space>
            ),
        },
        { title: 'Department', dataIndex: 'department' },
        { title: 'Role', dataIndex: 'role' },
        { title: 'Joined', dataIndex: 'joiningDate' },
        {
            title: 'Performance',
            dataIndex: 'performanceScore',
            render: (score) => <Progress percent={score} size="small" />,
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <Space>
                    <Button icon={<UndoOutlined />} onClick={() => handleRestore(record)}>
                        Restore
                    </Button>
                    <Button danger icon={<DeleteOutlined />} onClick={() => handlePermanentDelete(record)}>
                        Permanent Delete
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <DashboardMasterLayout>
            <div style={{ padding: 24 }}>
                <Title level={2}>Archived Employees</Title>
                <p>These employees have been soft-deleted. You can restore or permanently delete them.</p>
                <Link href="/dashboard/employees/active">
                    <Button type="link">← Back to Active Employees</Button>
                </Link>

                <Table
                    columns={columns}
                    dataSource={archived}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                    style={{ marginTop: 24 }}
                />
            </div>
        </DashboardMasterLayout>
    );
};

export default ArchivedEmployees;