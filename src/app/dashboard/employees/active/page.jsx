// app/dashboard/employees/active/page.jsx

'use client';

import React from 'react';
import { Typography } from 'antd';
import EmployeeList from '@/app/components/EmployeeList';
import DashboardMasterLayout from '@/Layouts/DashboadMasterLayout';

const { Title } = Typography;

export default function ActiveEmployeesPage() {
    return (
        <DashboardMasterLayout>
            <div style={{ padding: '24px' }}>
                <Title level={2}>Active Employees</Title>

                {/* Optional: Add form if you want inline add */}
                {/* <AddEmployeeForm onSuccess={() => window.location.reload()} /> */}

                <EmployeeList filterStatus="active" />
            </div>
        </DashboardMasterLayout>
    );
}