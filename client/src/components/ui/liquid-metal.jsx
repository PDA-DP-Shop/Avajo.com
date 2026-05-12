"use client";

import React, { memo, forwardRef, useState } from "react";
import { LiquidMetal as LiquidMetalShader } from "@paper-design/shaders-react";

// ============================================================================
// LiquidMetal - Base shader wrapper component
// ============================================================================

export const LiquidMetal = memo(function LiquidMetal({
    colorBack = "#aaaaac",
    colorTint = "#ffffff",
    speed = 0.5,
    repetition = 4,
    distortion = 0.1,
    scale = 1,
    className,
    style,
}) {
    return (
        <div
            className={className}
            style={{
              position: 'absolute',
              top: 0, right: 0, bottom: 0, left: 0,
              zIndex: 0,
              overflow: 'hidden',
              cursor: 'pointer',
              ...style
            }}
        >
            <LiquidMetalShader
                colorBack={colorBack}
                colorTint={colorTint}
                speed={speed}
                repetition={repetition}
                distortion={distortion}
                softness={0}
                shiftRed={0.3}
                shiftBlue={-0.3}
                angle={45}
                shape="none"
                scale={scale}
                fit="cover"
                style={{ width: "100%", height: "100%" }}
            />
        </div>
    );
});

LiquidMetal.displayName = "LiquidMetal";

// ============================================================================
// LiquidMetalButton - Premium button with liquid metal border effect
// ============================================================================

export const LiquidMetalButton = forwardRef(
    (
        {
            children,
            icon,
            borderWidth = 4,
            metalConfig,
            size = "md",
            className,
            disabled,
            style,
            ...props
        },
        ref
    ) => {
        const [isHovered, setIsHovered] = useState(false);
        const [isActive, setIsActive] = useState(false);

        const sizeStyles = {
            sm: { padding: icon ? '8px 24px 8px 10px' : '10px 28px', gap: '12px', fontSize: '0.875rem' },
            md: { padding: icon ? '12px 32px 12px 14px' : '14px 36px', gap: '16px', fontSize: '1rem' },
            lg: { padding: icon ? '16px 44px 16px 18px' : '20px 48px', gap: '20px', fontSize: '1.125rem' },
        };

        const iconSizes = {
            sm: { width: '32px', height: '32px' },
            md: { width: '40px', height: '40px' },
            lg: { width: '48px', height: '48px' },
        };

        return (
            <button
                ref={ref}
                disabled={disabled}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onMouseDown={() => setIsActive(true)}
                onMouseUp={() => setIsActive(false)}
                style={{
                  position: 'relative',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  border: 'none',
                  background: 'transparent',
                  padding: 0,
                  outline: 'none',
                  transition: 'transform 0.1s ease',
                  transform: isActive ? 'scale(0.98)' : 'scale(1)',
                  opacity: disabled ? 0.5 : 1,
                  pointerEvents: disabled ? 'none' : 'auto',
                  ...style
                }}
                className={className}
                {...props}
            >
                <div
                    style={{
                      position: 'relative',
                      borderRadius: '9999px',
                      overflow: 'hidden',
                      boxShadow: '0 20px 50px -12px rgba(0,0,0,0.25)',
                      padding: borderWidth
                    }}
                >
                    {/* Liquid Metal Border Layer */}
                    <LiquidMetal
                        colorBack={metalConfig?.colorBack ?? "#888888"}
                        colorTint={metalConfig?.colorTint ?? "#ffffff"}
                        speed={metalConfig?.speed ?? 0.4}
                        repetition={metalConfig?.repetition ?? 4}
                        distortion={metalConfig?.distortion ?? 0.15}
                        scale={metalConfig?.scale ?? 1}
                        style={{ borderRadius: '9999px' }}
                    />

                    {/* Inner Button Body */}
                    <div
                        style={{
                          position: 'relative',
                          zIndex: 10,
                          borderRadius: '9999px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isHovered ? '#f5f5f5' : '#ffffff',
                          transition: 'background-color 0.2s',
                          ...sizeStyles[size]
                        }}
                    >
                        {icon && (
                            <div
                                style={{
                                  borderRadius: '9999px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  backgroundColor: '#f5f5f5',
                                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.06)',
                                  ...iconSizes[size]
                                }}
                            >
                                <span style={{ color: '#404040' }}>
                                    {icon}
                                </span>
                            </div>
                        )}
                        <span style={{ fontWeight: 500, letterSpacing: '-0.025em', color: '#171717' }}>
                            {children}
                        </span>
                    </div>
                </div>
            </button>
        );
    }
);

LiquidMetalButton.displayName = "LiquidMetalButton";

export default LiquidMetalButton;
