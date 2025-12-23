
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
    LaptopOutlined, NotificationOutlined, UserOutlined, MoonOutlined, SunOutlined, MenuFoldOutlined,
    MenuUnfoldOutlined
} from '@ant-design/icons';
import { Breadcrumb, Layout, Menu, theme, Switch, Space, ConfigProvider, Button, Typography } from 'antd';

const { Header, Content, Sider } = Layout;

const { Text } = Typography;

const { defaultAlgorithm, darkAlgorithm } = theme;



// Sidebar menu items with Next.js Link for proper routing
const sidebarItems = [
    {
        key: 'employees',
        icon: <UserOutlined />,
        label: 'Employees',
        children: [
            {
                key: '/dashboard/employees/active',
                label: <Link href="/dashboard/employees/active">Active Employees</Link>,
            },
            {
                key: '/dashboard/employees/archived',
                label: <Link href="/dashboard/employees/archived">Archived Employees</Link>,
            },
        ],
    },

];

const DashboardMasterLayout = ({ children }) => {

    const pathname = usePathname();
    // For Bradecrumb 
    const pathSnippets = pathname.split('/').filter(i => i);
    const { token } = theme.useToken();

    const { colorBgContainer, borderRadiusLG } = token;

    // For Dark Mode
    const [isDark, setIsDark] = useState(true);

    // For Collapsed Menu
    const [collapsed, setCollapsed] = useState(false);

    const breadcrumbItems = [
        { href: '/' },
        ...pathSnippets.map((snippet, index) => {
            const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
            return {
                title: <Link href={url}>{snippet.charAt(0).toUpperCase() + snippet.slice(1)}</Link>,
            };
        }),
    ];


    return (
        <ConfigProvider theme={{ algorithm: isDark ? darkAlgorithm : defaultAlgorithm }}>


            <Layout suppressHydrationWarning style={{ minHeight: '100vh' }}>
                {/* Header */}
                <Header suppressHydrationWarning
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',  // Important: pushes items to ends
                        padding: '0 16px',                // Reduced padding for mobile
                        background: colorBgContainer,     // Now respects dark/light mode
                        position: 'sticky',
                        top: 0,
                        zIndex: 1000,
                        boxShadow: '0 1px 4px rgba(0, 21, 41, 0.08)',
                    }}
                >
                    {/* Left: Toggle Button + Logo */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        {/* Hamburger Toggle Button */}
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{
                                fontSize: '18px',
                                width: 64,
                                height: 64,
                                color: token.colorText,  // Adapts to theme
                            }}
                        />

                        {/* Logo / Title */}
                        <div
                            style={{
                                color: token.colorTextHeading,  // Better contrast in both modes
                                fontSize: '20px',
                                fontWeight: 'bold',
                            }}
                        >
                            <Text style={{ letterSpacing: '2px', lineHeight: '1.5', color: 'blue' }}>
                                Employee Dashboard
                            </Text>
                        </div>
                    </div>

                    {/* Right: Dark/Light Toggle */}
                    <Space>
                        <Switch
                            checked={isDark}
                            onChange={setIsDark}
                            checkedChildren={<MoonOutlined />}
                            unCheckedChildren={<SunOutlined />}
                        />
                    </Space>
                </Header>

                {/* Sidebar + Content */}
                <Layout suppressHydrationWarning>
                    <Sider suppressHydrationWarning
                        width={240}
                        collapsedWidth={80}
                        collapsible
                        collapsed={collapsed}
                        onCollapse={setCollapsed}
                        style={{ background: colorBgContainer }}
                    >
                        <Menu
                            mode="inline"
                            selectedKeys={[pathname]}
                            defaultOpenKeys={['employees']}
                            style={{ height: '100%', borderRight: 0 }}
                            items={sidebarItems}
                        />
                    </Sider>

                    <Layout style={{ padding: '24px' }}>
                        {/* Fixed Breadcrumb – using 'items' prop (no deprecation warning) */}
                        <Breadcrumb items={breadcrumbItems} style={{ marginBottom: 16 }} />

                        <Content suppressHydrationWarning
                            style={{
                                padding: 24,
                                background: colorBgContainer,
                                borderRadius: borderRadiusLG,
                                minHeight: 280,
                                boxShadow: '0 1px 3px rgba(0, 21, 41, 0.08)',
                            }}
                        >
                            {children}
                        </Content>
                    </Layout>
                </Layout>
            </Layout>
        </ConfigProvider>
    );
};

export default DashboardMasterLayout;