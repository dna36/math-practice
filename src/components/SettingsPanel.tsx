import { useState } from 'react';
import { storage } from '../storage/adapters/localStorage';

interface SettingsPanelProps {
  onClose: () => void;
  onReset: () => void;
}

export function SettingsPanel({ onClose, onReset }: SettingsPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleReset = () => {
    storage.resetAll();
    onReset();
  };

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <div className="settings-header">
          <h2 className="settings-title">⚙️ 设置</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="settings-section">
          <h3 className="settings-section-title">数据管理</h3>

          <button
            className="settings-danger-btn"
            onClick={() => setShowConfirm(true)}
          >
            🗑️ 重置所有数据
          </button>
        </div>

        <div className="settings-section">
          <h3 className="settings-section-title">关于</h3>
          <div className="settings-about">
            <div className="settings-row">
              <span className="settings-label">应用名称</span>
              <span className="settings-value">数学练习大师</span>
            </div>
            <div className="settings-row">
              <span className="settings-label">版本</span>
              <span className="settings-value">0.1.0.0</span>
            </div>
            <div className="settings-row">
              <span className="settings-label">数据存储</span>
              <span className="settings-value">本地存储 (localStorage)</span>
            </div>
          </div>
        </div>

        {/* Confirm dialog */}
        {showConfirm && (
          <div className="confirm-dialog">
            <div className="confirm-card">
              <p className="confirm-text">
                确定要重置所有数据吗？<br/>
                <strong>所有卡牌、进度、成就都将清空，此操作不可恢复！</strong>
              </p>
              <div className="confirm-actions">
                <button
                  className="confirm-cancel"
                  onClick={() => setShowConfirm(false)}
                >
                  取消
                </button>
                <button
                  className="confirm-ok"
                  onClick={handleReset}
                >
                  确认重置
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
