import React, { useState, useEffect } from 'react';
import { Table, Badge, Avatar, Button, Input } from '@/components/ui';
import styles from './MemberListTable.module.css';

interface Member {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joinedAt: Date;
  lastActive?: Date;
}

interface MemberListTableProps {
  groupId: string;
  onMemberClick?: (member: Member) => void;
  onBulkAction?: (action: string, memberIds: string[]) => void;
}

export const MemberListTable: React.FC<MemberListTableProps> = ({
  groupId,
  onMemberClick,
  onBulkAction,
}) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchMembers();
  }, [groupId, searchQuery]);

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/enterprise/groups/${groupId}/members/search`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: searchQuery,
          }),
        },
      );

      const data = await response.json();
      if (data.success) {
        setMembers(data.members);
      }
    } catch (error) {
      console.error('Failed to fetch members:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = () => {
    if (selectedMembers.size === members.length) {
      setSelectedMembers(new Set());
    } else {
      setSelectedMembers(new Set(members.map((m) => m.id)));
    }
  };

  const handleSelectMember = (memberId: string) => {
    const newSelected = new Set(selectedMembers);
    if (newSelected.has(memberId)) {
      newSelected.delete(memberId);
    } else {
      newSelected.add(memberId);
    }
    setSelectedMembers(newSelected);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner':
        return 'authority';
      case 'admin':
        return 'verified';
      case 'moderator':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'suspended':
        return 'warning';
      case 'banned':
        return 'danger';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      key: 'select',
      header: 'Select',
      render: (member: Member) => (
        <input
          type="checkbox"
          checked={selectedMembers.has(member.id)}
          onChange={() => handleSelectMember(member.id)}
        />
      ),
    },
    {
      key: 'name',
      header: 'Member',
      sortable: true,
      render: (member: Member) => (
        <div className={styles.memberCell}>
          <Avatar name={member.name} size="sm" />
          <div>
            <div className={styles.memberName}>{member.name}</div>
            <div className={styles.memberEmail}>{member.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      render: (member: Member) => (
        <Badge variant={getRoleBadgeVariant(member.role)}>
          {member.role}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (member: Member) => (
        <Badge variant={getStatusBadgeVariant(member.status)}>
          {member.status}
        </Badge>
      ),
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      sortable: true,
      render: (member: Member) => (
        <span>{new Date(member.joinedAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      sortable: true,
      render: (member: Member) => (
        <span>
          {member.lastActive
            ? new Date(member.lastActive).toLocaleDateString()
            : 'Never'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (member: Member) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onMemberClick?.(member)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <input
          type="checkbox"
          checked={selectedMembers.size === members.length && members.length > 0}
          onChange={handleSelectAll}
          aria-label="Select all members"
        />
        <Input
          placeholder="Search members..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.search}
        />

        {selectedMembers.size > 0 && (
          <div className={styles.bulkActions}>
            <span className={styles.selectedCount}>
              {selectedMembers.size} selected
            </span>
            <Button
              size="sm"
              onClick={() =>
                onBulkAction?.('change_role', Array.from(selectedMembers))
              }
            >
              Change Role
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() =>
                onBulkAction?.('remove', Array.from(selectedMembers))
              }
            >
              Remove
            </Button>
          </div>
        )}
      </div>

      <Table
        columns={columns}
        data={members}
        loading={loading}
      />
    </div>
  );
};
