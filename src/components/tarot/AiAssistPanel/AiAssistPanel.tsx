import { useEffect, useRef, useState } from 'react';
import { PrimaryButton } from '../../common/PrimaryButton/PrimaryButton';
import styles from './AiAssistPanel.module.css';

interface AiAssistPanelProps {
    prompt: string;
}

const CHATGPT_BASE_URL = 'https://chatgpt.com/';

type CopyStatus = 'idle' | 'copied' | 'failed';

const copyStatusMessageMap: Record<CopyStatus, string> = {
    idle: '',
    copied: 'プロンプトをコピーしました。開いたAIの入力欄に貼り付けてください。',
    failed: 'コピーに失敗しました。下のプロンプトを手動で選択してコピーしてください。',
};

export const AiAssistPanel = ({ prompt }: AiAssistPanelProps) => {
    const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
    const previewRef = useRef<HTMLDetailsElement>(null);

    // 通知は数秒後に自動で消す（タイマーとの同期）
    useEffect(() => {
        if (copyStatus === 'idle') {
            return;
        }

        const timerId = window.setTimeout(() => {
            setCopyStatus('idle');
        }, 4000);

        return () => {
            window.clearTimeout(timerId);
        };
    }, [copyStatus]);

    const handleCopyPrompt = async () => {
        try {
            await navigator.clipboard.writeText(prompt);
            setCopyStatus('copied');
        } catch {
            setCopyStatus('failed');
            if (previewRef.current) {
                previewRef.current.open = true;
            }
        }
    };

    return (
        <section className={styles.panel}>
            <div className={styles.header}>
                <h2 className={styles.title}>AIで相談する</h2>
                <p className={styles.description}>
                    「プロンプトをコピー」を押し、ChatGPTやお好みの生成AIの入力欄に貼り付けてください。
                    <br />
                    相談内容はURLに含めず、貼り付ける内容を自分で確認してから送信できます。
                </p>
            </div>

            <div className={styles.buttonRow}>
                <PrimaryButton onClick={() => void handleCopyPrompt()}>プロンプトをコピー</PrimaryButton>
                <a
                    className={styles.linkButton}
                    href={CHATGPT_BASE_URL}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="ChatGPTを開く（新しいタブで開きます）"
                >
                    ChatGPTを開く
                </a>
            </div>

            <details ref={previewRef} className={styles.preview}>
                <summary>コピーする内容を確認する（相談内容を含む）</summary>
                <textarea
                    className={styles.promptText}
                    aria-label="コピーするプロンプト"
                    value={prompt}
                    readOnly
                    rows={7}
                />
            </details>

            {/* コピー結果をスクリーンリーダーにも通知する（aria-live: 常時 DOM に存在） */}
            <p className={styles.copyStatus} role="status">
                {copyStatusMessageMap[copyStatus]}
            </p>
        </section>
    );
};
