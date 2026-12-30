import preview from '../../../.storybook/preview';
import { expect, fn } from 'storybook/test';

import { Button } from './Button';

const variants = ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const;
const sizes = ['xs', 'sm', 'md', 'lg'] as const;

const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Triggers an action. Supports five visual variants, four sizes, a loading state, ' +
          'full-width and icon-only layouts. Accepts every native `<button>` attribute and forwards its ref.',
      },
    },
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'inline-radio', options: sizes },
    loading: { control: 'boolean' },
    disabled: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    iconOnly: { control: 'boolean' },
    children: { control: 'text' },
  },
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'md',
    onClick: fn(),
  },
});

/** Change any prop in the Controls panel. */
export const Playground = meta.story({});

export const Variants = meta.story({
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant[0]?.toUpperCase() + variant.slice(1)}
        </Button>
      ))}
    </div>
  ),
});

export const Sizes = meta.story({
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
      {sizes.map((size) => (
        <Button key={size} {...args} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
});

export const Loading = meta.story({
  args: { loading: true, children: 'Saving' },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Saving' });
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    button.click(); // native click: a disabled button must ignore it
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Disabled = meta.story({
  args: { disabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await expect(button).toBeDisabled();
    button.click(); // native click: a disabled button must ignore it
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const FullWidth = meta.story({
  args: { fullWidth: true, children: 'Continue' },
  parameters: { layout: 'padded' },
});

/** Icon-only buttons have no visible text, so they need an `aria-label`. */
export const IconOnly = meta.story({
  args: { iconOnly: true, 'aria-label': 'Add item', children: <PlusIcon /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Add item' })).toBeInTheDocument();
  },
});

export const ClickInteraction = meta.story({
  name: 'Test: click fires onClick',
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

export const KeyboardInteraction = meta.story({
  name: 'Test: keyboard activation',
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});
