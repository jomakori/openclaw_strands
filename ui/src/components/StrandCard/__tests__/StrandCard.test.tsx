import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import StrandCard from "../StrandCard";
import type { Strand } from "../../../types";

// Mock the UI store
const mockOpenBottomSheet = vi.fn();
const mockSelectTag = vi.fn();
vi.mock("../../../stores", () => ({
  useUIStore: () => ({
    openBottomSheet: mockOpenBottomSheet,
    selectTag: mockSelectTag,
  }),
}));

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, whileHover, whileTap, ...props }: any) => (
      <div {...props}>{children}</div>
    ),
  },
}));

// Mock lucide-react icons
vi.mock("lucide-react", () => ({
  MessageSquare: () => <div data-testid="icon-message-square" />,
  Link: () => <div data-testid="icon-link" />,
  Image: () => <div data-testid="icon-image" />,
  File: () => <div data-testid="icon-file" />,
  Calendar: () => <div data-testid="icon-calendar" />,
  User: () => <div data-testid="icon-user" />,
}));

describe("StrandCard", () => {
  const mockStrand: Strand = {
    id: "123",
    raw_content: "This is a test strand content",
    content_type: "text",
    summary: "A test summary",
    tags: ["test", "demo"],
    source: "manual",
    created_at: "2024-01-01T12:00:00Z",
    enriched_at: null,
    metadata: {},
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders strand content correctly", () => {
    render(<StrandCard strand={mockStrand} />);

    // Check that summary is displayed
    expect(screen.getByText("A test summary")).toBeInTheDocument();

    // Check tags are rendered
    expect(screen.getByText("#test")).toBeInTheDocument();
    expect(screen.getByText("#demo")).toBeInTheDocument();

    // Check date formatting (should show formatted date)
    expect(screen.getByText("Jan 1")).toBeInTheDocument();

    // Check source label
    expect(screen.getByText("Manual")).toBeInTheDocument();
  });

  it("calls onClick when card is clicked", () => {
    const handleClick = vi.fn();
    render(<StrandCard strand={mockStrand} onClick={handleClick} />);

    const card = screen.getByTestId("strand-card");
    fireEvent.click(card);

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("calls openBottomSheet and selectTag when tag is clicked", () => {
    render(<StrandCard strand={mockStrand} />);

    const tag = screen.getByText("#test");
    fireEvent.click(tag);

    expect(mockSelectTag).toHaveBeenCalledWith("test");
    expect(mockOpenBottomSheet).toHaveBeenCalledWith("test");
  });

  it("renders appropriate icon based on content_type", () => {
    const imageStrand: Strand = {
      ...mockStrand,
      content_type: "image",
    };
    render(<StrandCard strand={imageStrand} />);

    expect(screen.getByTestId("icon-image")).toBeInTheDocument();
  });
});
