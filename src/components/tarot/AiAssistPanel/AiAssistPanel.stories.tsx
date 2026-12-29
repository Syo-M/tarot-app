import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { AiAssistPanel } from './AiAssistPanel';

const samplePrompt = [
  '# タロット総合鑑定の依頼',
  '',
  '## 相談内容',
  '仕事の転機について',
].join('\n');

const meta = {
  component: AiAssistPanel,
  args: { prompt: samplePrompt },
} satisfies Meta<typeof AiAssistPanel>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ChatGptLinkDoesNotCarryPrompt: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: /ChatGPTを開く（新しいタブで開きます）/ });

    await expect(link).toHaveAttribute('href', 'https://chatgpt.com/');
    await expect(link).toHaveAttribute('rel', 'noreferrer');
  },
};

export const CopyAnnouncesResult: Story = {
  play: async ({ canvas, step }) => {
    await step('コピー実行で aria-live 領域に結果が通知される', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'プロンプトをコピー' }));

      // 実行環境の clipboard 権限により成功/失敗いずれかのメッセージが出る
      await waitFor(async () => {
        await expect(canvas.getByRole('status')).toHaveTextContent(/コピー(しました|に失敗しました)/);
      });
    });
  },
};

export const PromptPreview: Story = {
  args: { prompt: samplePrompt + '\n' + '架空の相談内容'.repeat(500) },
  play: async ({ canvas, args }) => {
    const link = canvas.getByRole('link', { name: /ChatGPTを開く/ });
    await expect(link).toHaveAttribute('href', 'https://chatgpt.com/');
    await userEvent.click(canvas.getByText('コピーする内容を確認する（相談内容を含む）'));
    await expect(canvas.getByRole('textbox', { name: 'コピーするプロンプト' })).toHaveValue(args.prompt);
  },
};
