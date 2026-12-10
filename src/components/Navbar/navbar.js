"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  Target,
  Database,
  BookOpen,
  Calendar,
  Camera,
  Home,
  Info,
} from "lucide-react";
import Image from "next/image";

const LamaNavbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState(null);
  const [openNestedMenu, setOpenNestedMenu] = useState(null);

  const getActiveTab = () => {
    if (pathname === "/") return "Home";
    if (pathname.startsWith("/AboutPage")) return "About";
    if (pathname.startsWith("/programmes")) return "Events";
    if (pathname.startsWith("/dashboard")) return "Components";
    if (pathname.startsWith("/resources/interventions-database"))
      return "Components";
    if (pathname.startsWith("/resources/tools-frameworks")) return "Components";
    if (pathname.startsWith("/resources/advisory_outputs")) return "Components";
    if (pathname.startsWith("/resources/publications")) return "Resources";
    if (pathname.startsWith("/stakeholders")) return "Resources";
    if (pathname.startsWith("/indicators")) return "Indicators";
    if (pathname.startsWith("/gallery")) return "Gallery";
    return "";
  };

  const menuItems = [
    {
      name: "Home",
      icon: <Home className="w-4 h-4" />,
      href: "/",
    },
    {
      name: "About",
      icon: <Info className="w-4 h-4" />,
      href: "/AboutPage",
    },
    // {
    //   name: "Events",
    //   icon: <Calendar className="w-4 h-4" />,
    //   href: "/programmes",
    // },
    {
      name: "Components",
      icon: <Target className="w-4 h-4" />,
      href: "/dashboard/sitedashboard",
      subItems: [
        {
          name: "Interactive Dashboard",
          href: "/dashboard/sitedashboard",
          description: "Kenya community survey",
        },
        {
          name: "Benin Household Survey",
          href: "/dashboard/benin",
          description: "Glazoué, Benin",
        },
        {
          name: "LLA Interventions Database",
          href: "/resources/interventions-database",
          description: "Projects & lessons learned",
        },
        {
          name: "Tools & Frameworks",
          href: "/resources/tools-frameworks",
          description: "Guides, documents, data",
        },
        {
          name: "Stakeholders",
          isNested: true,
          nestedItems: [
            {
              name: "Expert Advisory",
              href: "/resources/advisory_outputs",
              description: "Advisory & expert group outputs",
            },
          ],
        },
      ],
    },
    {
      name: "Indicators",
      icon: <Database className="w-4 h-4" />,
      href: "/indicators",
      subItems: [
        {
          name: "FGD Indicators",
          href: "/indicators/FGD-indicator",
          description: "Focus Group Discussion data — Kisumu, Nandi, Vihiga",
          isCategory: true,
        },
        {
          name: "LLA Indicators",
          href: "/indicators/Lama-indicator",
          description: "Locally-led adaptation metrics",
          isCategory: true,
        },
        {
          name: "Sub-national",
          isNested: true,
          nestedItems: [
            {
              name: "County Integrated Development Plans (CIDPs)",
              href: "/indicators/County_Intergrated_Development_Plans",
              description: "County-level development frameworks",
            },
            {
              name: "County Climate Change Adaptation Plans (CCAPs)",
              href: "/indicators/County_Climate_Change_Adaptation",
              description: "County adaptation strategies",
            },
          ],
        },
        {
          name: "National",
          isNested: true,
          nestedItems: [
            {
              name: "Nationally Determined Contributions (NDCs)",
              href: "/indicators/National_NDC",
              description: "National climate commitments",
            },
            {
              name: "National Climate Change Action Plan (NCCAP)",
              href: "/indicators/National_Climate_Change_Action_Plan",
              description: "National climate action strategy",
            },
            {
              name: "National Adaptation Plans (NAPs)",
              href: "/indicators/National_Adaptation_Plans",
              description: "National adaptation frameworks",
            },
          ],
        },
        {
          name: "Global",
          isNested: true,
          nestedItems: [
            {
              name: "Global Goal on Adaptation (GGA)",
              href: "/indicators/Global_Goal_on_Adaptation",
              description: "International adaptation targets",
            },
            {
              name: "Global Indicators",
              href: "/indicators/gloabal_indicators",
              description: "International climate metrics",
            },
            {
              name: "MECCF × GGA Crosswalk",
              href: "/indicators/GGA_MECCF_Crosswalk",
              description: "Kenya's priority indicators linked to GGA",
            },
          ],
        },
      ],
    },
    {
      name: "Resources",
      icon: <BookOpen className="w-4 h-4" />,
      href: "/resources/publications",
      subItems: [
        {
          name: "Publications",
          href: "/resources/publications",
          description: "Research publications and reports",
        },
        {
          name: "Organizations",
          href: "/stakeholders/organizations",
          description: "CBOs and partners involved in LAMA",
        },
        {
          name: "Diaries",
          href: "/stakeholders/diaries-blogs",
          description: "LAMA Diaries & Blogs",
        },
        {
          name: "Impact Stories",
          href: "/impact-stories",
          description: "Community videos on locally led adaptation",
        },
      ],
    },
    // {
    //   name: "Activities",
    //   icon: <Calendar className="w-4 h-4" />,
    //   href: "/activities",
    //   subItems: [
    //     { name: "Webinars", href: "/activities/webinars" },
    //     { name: "Workshops", href: "/activities/workshops" },
    //     {
    //       name: "Events",
    //       href: "/activities/events",
    //       description: "Platform Launch & more",
    //     },
    //   ],
    // },
    {
      name: "Gallery",
      icon: <Camera className="w-4 h-4" />,
      href: "/gallery",
    },
  ];

  const handleTabClick = (tabName) => {
    setMobileMenuOpen(false);
    setOpenSubMenu(null);
    setOpenNestedMenu(null);
  };

  const toggleSubMenu = (itemName) => {
    setOpenSubMenu(openSubMenu === itemName ? null : itemName);
    setOpenNestedMenu(null);
  };

  const toggleNestedMenu = (itemName) => {
    setOpenNestedMenu(openNestedMenu === itemName ? null : itemName);
  };

  const activeTab = getActiveTab();

  return (
    <>
      <nav className="fixed top-0 inset-x-0 z-50 bg-white border-b border-gray-200 shadow-sm w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Logo Section */}
            <Link
              href="/"
              className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0 min-w-0"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 relative flex-shrink-0">
                <Image
                  src="/images/LAMA-logo.png"
                  alt="LAMA Logo"
                  width={40}
                  height={40}
                  className="rounded-lg object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-lg sm:text-xl text-gray-900 truncate">
                  LAMA
                </span>
                <span className="text-xs text-gray-500 hidden sm:block">
                  Platform
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex flex-1 justify-end items-center ml-4">
              <div className="flex space-x-1">
                {menuItems.map((item) => (
                  <div key={item.name} className="relative group">
                    {item.subItems ? (
                      <>
                        <button
                          className={`px-2 xl:px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 hover:bg-gray-50 flex items-center space-x-1 whitespace-nowrap ${
                            activeTab === item.name
                              ? "bg-[#e7f2e6] text-green-700 shadow-sm"
                              : "text-gray-700 hover:text-gray-900"
                          }`}
                          onClick={() => router.push(item.href)}
                        >
                          <span className="hidden xl:flex xl:items-center xl:space-x-2">
                            {item.icon}
                            <span>{item.name}</span>
                          </span>
                          <span className="xl:hidden flex items-center space-x-1">
                            {item.icon}
                            <span className="max-w-[60px] truncate">
                              {item.name}
                            </span>
                          </span>
                          <ChevronDown className="w-3 h-3 xl:w-4 xl:h-4 transition-transform group-hover:rotate-180 flex-shrink-0" />
                        </button>

                        {/* Desktop Dropdown */}
                        <div className="absolute top-full left-0 mt-1 w-72 xl:w-80 bg-white rounded-lg shadow-lg border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                          <div className="p-2 xl:p-3">
                            <div className="space-y-1">
                              {item.subItems.map((subItem) => (
                                <div key={subItem.name}>
                                  {subItem.isNested ? (
                                    <div className="group/nested">
                                      <div className="p-2 xl:p-2.5 rounded-md bg-green-50 hover:bg-green-100 border border-green-200 transition-colors duration-150 cursor-pointer flex items-center justify-between">
                                        <div>
                                          <div className="font-semibold text-green-700 text-xs xl:text-sm leading-tight">
                                            {subItem.name}
                                          </div>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-green-600 transition-transform duration-200 group-hover/nested:rotate-90" />
                                      </div>

                                      {/* Nested items expand inline below, never off-screen */}
                                      <div className="grid grid-rows-[0fr] group-hover/nested:grid-rows-[1fr] transition-all duration-200">
                                        <div className="overflow-hidden">
                                          <div className="pt-1 pl-3 space-y-1">
                                            {subItem.nestedItems.map(
                                              (nestedItem) => (
                                                <Link
                                                  key={nestedItem.name}
                                                  href={nestedItem.href}
                                                  className="block p-2 xl:p-2.5 rounded-md bg-white hover:bg-green-50 border border-gray-100 hover:border-green-200 transition-colors duration-150 group/item shadow-sm"
                                                >
                                                  <div className="font-medium text-gray-900 text-xs xl:text-sm leading-tight group-hover/item:text-green-700 transition-colors">
                                                    {nestedItem.name}
                                                  </div>
                                                  {nestedItem.description && (
                                                    <div className="text-xs text-gray-500 mt-1 leading-tight">
                                                      {nestedItem.description}
                                                    </div>
                                                  )}
                                                </Link>
                                              ),
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <Link
                                      href={subItem.href}
                                      className={`block p-2 xl:p-2.5 rounded-md hover:bg-gray-50 transition-colors duration-150 group/item ${
                                        subItem.isCategory
                                          ? "border-l-2 border-green-600"
                                          : ""
                                      }`}
                                    >
                                      <div
                                        className={`font-medium text-gray-900 text-xs xl:text-sm leading-tight group-hover/item:text-green-700 transition-colors ${
                                          subItem.isCategory
                                            ? "font-semibold text-green-700"
                                            : ""
                                        }`}
                                      >
                                        {subItem.name}
                                      </div>
                                      {subItem.description && (
                                        <div className="text-xs text-gray-500 mt-1 leading-tight">
                                          {subItem.description}
                                        </div>
                                      )}
                                    </Link>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <Link
                        href={item.href}
                        className={`px-2 xl:px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 flex items-center space-x-1 whitespace-nowrap ${
                          activeTab === item.name
                            ? "bg-[#e7f2e6] text-green-700 shadow-sm"
                            : "text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                        }`}
                      >
                        <span className="hidden xl:flex xl:items-center xl:space-x-2">
                          {item.icon}
                          <span>{item.name}</span>
                        </span>
                        <span className="xl:hidden flex items-center space-x-1">
                          {item.icon}
                          <span className="max-w-[60px] truncate">
                            {item.name}
                          </span>
                        </span>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden flex-shrink-0 ml-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-gray-700 h-9 w-9 sm:h-10 sm:w-10"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                ) : (
                  <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-200 shadow-lg max-h-[calc(100vh-3.5rem)] sm:max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 space-y-1">
              {menuItems.map((item) => (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      className={`flex-1 text-left px-3 sm:px-4 py-2.5 sm:py-3 rounded-md text-sm font-medium transition-all duration-200 flex items-center ${
                        activeTab === item.name
                          ? "bg-[#e7f2e6] text-green-700"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                      onClick={() =>
                        !item.subItems && handleTabClick(item.name)
                      }
                    >
                      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                        {item.icon}
                        <span className="truncate">{item.name}</span>
                      </div>
                    </Link>
                    {item.subItems && (
                      <button
                        onClick={() => toggleSubMenu(item.name)}
                        className="p-2 text-gray-700 hover:bg-gray-50 rounded-md ml-1"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            openSubMenu === item.name ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Mobile Submenu */}
                  {item.subItems && openSubMenu === item.name && (
                    <div className="pl-6 sm:pl-8 space-y-1 pb-2">
                      {item.subItems.map((subItem) => (
                        <div key={subItem.name}>
                          {subItem.isNested ? (
                            <div>
                              <button
                                onClick={() => toggleNestedMenu(subItem.name)}
                                className="w-full flex items-center justify-between px-3 sm:px-4 py-2.5 text-sm font-semibold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 rounded-md transition-colors duration-150"
                              >
                                <span className="flex items-center gap-2">
                                  {subItem.name}
                                  <span className="text-[10px] bg-green-200 text-green-800 px-1.5 py-0.5 rounded">
                                    tap
                                  </span>
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform ${
                                    openNestedMenu === subItem.name
                                      ? "rotate-180"
                                      : ""
                                  }`}
                                />
                              </button>

                              {openNestedMenu === subItem.name && (
                                <div className="pl-4 space-y-1 mt-1 border-l-2 border-green-300">
                                  {subItem.nestedItems.map((nestedItem) => (
                                    <Link
                                      key={nestedItem.name}
                                      href={nestedItem.href}
                                      className="block px-3 sm:px-4 py-2 text-sm text-gray-600 hover:text-gray-900 bg-white hover:bg-green-50 border border-transparent hover:border-green-200 rounded-md transition-colors duration-150"
                                      onClick={() => handleTabClick(item.name)}
                                    >
                                      <div className="font-medium">
                                        {nestedItem.name}
                                      </div>
                                      {nestedItem.description && (
                                        <div className="text-xs text-gray-500 mt-1">
                                          {nestedItem.description}
                                        </div>
                                      )}
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : (
                            <Link
                              href={subItem.href}
                              className={`block px-3 sm:px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors duration-150 ${
                                subItem.isCategory
                                  ? "border-l-2 border-green-600 font-semibold text-green-700"
                                  : ""
                              }`}
                              onClick={() => handleTabClick(item.name)}
                            >
                              <div className="font-medium">{subItem.name}</div>
                              {subItem.description && (
                                <div className="text-xs text-gray-500 mt-1">
                                  {subItem.description}
                                </div>
                              )}
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </nav>
      {/* Spacer so page content sits below the fixed navbar */}
      <div className="h-14 sm:h-16" />
    </>
  );
};

export default LamaNavbar;
