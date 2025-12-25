'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import styles from './settings.module.css';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('security');
  const [showSeedPhrase, setShowSeedPhrase] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [publicProfile, setPublicProfile] = useState(false);

  const tabs = [
    { id: 'security', label: '🔐 Security' },
    { id: 'profile', label: '👤 Profile' },
    { id: 'notifications', label: '🔔 Notifications' },
    { id: 'privacy', label: '🔒 Privacy' },
    { id: 'account', label: '⚙️ Account' },
  ];

  const handleExportKeys = () => {
    alert('Private key export initiated. Keep this secure!');
  };

  const handleBackupSeedPhrase = () => {
    setShowSeedPhrase(true);
  };

  return (
    <main className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>⚙️ Settings</h1>
        <p className={styles.subtitle}>Manage your account and preferences</p>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        defaultTab={activeTab}
        onChange={setActiveTab}
        variant="line"
        fullWidth
      />

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className={styles.securityTab}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>🔐 Non-Custodial Identity</h3>
              <p className={styles.cardDescription}>
                Your identity is secured by cryptographic keys. You own your private key - we never store it.
              </p>
              
              <div className={styles.settingsList}>
                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Backup Seed Phrase</div>
                    <div className={styles.settingDescription}>
                      View and backup your 12-word recovery phrase
                    </div>
                  </div>
                  <Button variant="secondary" onClick={handleBackupSeedPhrase}>
                    View Phrase
                  </Button>
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Export Private Key</div>
                    <div className={styles.settingDescription}>
                      Export your encrypted private key for backup
                    </div>
                  </div>
                  <Button variant="secondary" onClick={handleExportKeys}>
                    Export
                  </Button>
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Change Password</div>
                    <div className={styles.settingDescription}>
                      Update the password that encrypts your local keys
                    </div>
                  </div>
                  <Button variant="secondary">Change</Button>
                </div>
              </div>
            </Card>

            {showSeedPhrase && (
              <Card className={styles.seedPhraseCard}>
                <div className={styles.warningBanner}>
                  <span className={styles.warningIcon}>⚠️</span>
                  <div>
                    <div className={styles.warningTitle}>Keep This Secret!</div>
                    <div className={styles.warningText}>
                      Never share your seed phrase. Anyone with these words can access your account.
                    </div>
                  </div>
                </div>

                <div className={styles.seedPhraseGrid}>
                  {['apple', 'banana', 'cherry', 'dragon', 'eagle', 'forest', 'garden', 'house', 'island', 'jungle', 'kite', 'lemon'].map((word, i) => (
                    <div key={i} className={styles.seedWord}>
                      <span className={styles.seedNumber}>{i + 1}</span>
                      <span className={styles.seedText}>{word}</span>
                    </div>
                  ))}
                </div>

                <Button variant="ghost" onClick={() => setShowSeedPhrase(false)}>
                  Hide Phrase
                </Button>
              </Card>
            )}

            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>🔑 Active Sessions</h3>
              <div className={styles.sessionsList}>
                <div className={styles.sessionItem}>
                  <div className={styles.sessionInfo}>
                    <div className={styles.sessionDevice}>💻 Chrome on MacOS</div>
                    <div className={styles.sessionDetails}>Current session • Last active now</div>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className={styles.profileTab}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>👤 Profile Information</h3>
              
              <div className={styles.formSection}>
                <Input
                  label="Display Name"
                  placeholder="John Doe"
                  defaultValue="John Doe"
                />
                
                <div className={styles.formGroup}>
                  <label className={styles.label}>Bio</label>
                  <textarea
                    className={styles.textarea}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    maxLength={500}
                  />
                  <span className={styles.charCount}>0 / 500</span>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Avatar</label>
                  <div className={styles.avatarUpload}>
                    <div className={styles.avatarPreview}>👤</div>
                    <Button variant="secondary" size="sm">Upload Image</Button>
                  </div>
                </div>

                <Button>Save Changes</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className={styles.notificationsTab}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>🔔 Notification Preferences</h3>
              
              <div className={styles.settingsList}>
                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Email Notifications</div>
                    <div className={styles.settingDescription}>
                      Receive updates via email
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailNotifications}
                    onChange={(e) => setEmailNotifications(e.target.checked)}
                    className={styles.checkbox}
                  />
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Push Notifications</div>
                    <div className={styles.settingDescription}>
                      Receive browser push notifications
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={pushNotifications}
                    onChange={(e) => setPushNotifications(e.target.checked)}
                    className={styles.checkbox}
                  />
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>New Issues in Your Area</div>
                    <div className={styles.settingDescription}>
                      Get notified when issues are reported nearby
                    </div>
                  </div>
                  <input type="checkbox" checked={true} onChange={() => {}} className={styles.checkbox} />
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Group Activity</div>
                    <div className={styles.settingDescription}>
                      Updates from your SURVA groups
                    </div>
                  </div>
                  <input type="checkbox" checked={true} onChange={() => {}} className={styles.checkbox} />
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Verification Updates</div>
                    <div className={styles.settingDescription}>
                      Status changes on your verification applications
                    </div>
                  </div>
                  <input type="checkbox" checked={true} onChange={() => {}} className={styles.checkbox} />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Privacy Tab */}
        {activeTab === 'privacy' && (
          <div className={styles.privacyTab}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>🔒 Privacy Settings</h3>
              
              <div className={styles.settingsList}>
                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Public Profile</div>
                    <div className={styles.settingDescription}>
                      Allow others to view your profile
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={publicProfile}
                    onChange={(e) => setPublicProfile(e.target.checked)}
                    className={styles.checkbox}
                  />
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Show Activity</div>
                    <div className={styles.settingDescription}>
                      Display your confirmations and posts publicly
                    </div>
                  </div>
                  <input type="checkbox" checked={true} onChange={() => {}} className={styles.checkbox} />
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Location Sharing</div>
                    <div className={styles.settingDescription}>
                      Share approximate location for jurisdiction matching
                    </div>
                  </div>
                  <input type="checkbox" checked={true} onChange={() => {}} className={styles.checkbox} />
                </div>
              </div>
            </Card>

            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>📊 Data & Privacy</h3>
              <div className={styles.settingsList}>
                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Download Your Data</div>
                    <div className={styles.settingDescription}>
                      Export all your data in JSON format
                    </div>
                  </div>
                  <Button variant="secondary">Download</Button>
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>View Privacy Policy</div>
                    <div className={styles.settingDescription}>
                      Read our privacy policy and terms
                    </div>
                  </div>
                  <Button variant="ghost">View</Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div className={styles.accountTab}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>⚙️ Account Settings</h3>
              
              <div className={styles.settingsList}>
                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Language</div>
                    <div className={styles.settingDescription}>
                      Choose your preferred language
                    </div>
                  </div>
                  <select className={styles.select}>
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                    <option>Hindi</option>
                  </select>
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Theme</div>
                    <div className={styles.settingDescription}>
                      Choose light or dark mode
                    </div>
                  </div>
                  <select className={styles.select}>
                    <option>Light</option>
                    <option>Dark</option>
                    <option>Auto</option>
                  </select>
                </div>
              </div>
            </Card>

            <Card className={styles.dangerCard}>
              <h3 className={styles.cardTitle}>⚠️ Danger Zone</h3>
              
              <div className={styles.settingsList}>
                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Log Out</div>
                    <div className={styles.settingDescription}>
                      Sign out of your account
                    </div>
                  </div>
                  <Button variant="secondary">Log Out</Button>
                </div>

                <div className={styles.settingItem}>
                  <div className={styles.settingInfo}>
                    <div className={styles.settingLabel}>Delete Account</div>
                    <div className={styles.settingDescription}>
                      Permanently delete your account and all data
                    </div>
                  </div>
                  <Button variant="danger">Delete Account</Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
