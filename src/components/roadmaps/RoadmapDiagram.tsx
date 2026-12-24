'use client'

import React, { useState, useEffect, useCallback, useMemo, useRef, Suspense } from 'react'
import { flushSync } from 'react-dom'
import { useSearchParams } from 'next/navigation'
import {
  ReactFlow,
  Background,
  useNodesState,
  Node,
  Edge,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant,
  PanOnScrollMode,
  type NodeTypes,
  type EdgeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Search, ArrowLeft, Loader2, X } from 'lucide-react'
import Link from 'next/link'

import SkillNode, { type SkillNodeData, type SkillProgressState } from './SkillNode'
import AnimatedCircuitEdge from './AnimatedCircuitEdge'
import SkillPanel from './SkillPanel'

import { getLayoutedElements, NODE_WIDTH } from '@/lib/layout/graphLayout'
import type { CareerPath, Skill } from '@/types/skills'
import { useToast } from '@/components/ui/Toast'
import {
  importGuestProgress, readGuestProgress, toDbStatus, writeGuestProgress,
  type Progress, type SavedStatus,
} from '@/lib/roadmaps/progress'

const HEADER_HEIGHT = 60

const nodeTypes: NodeTypes = {
  customNode: SkillNode as NodeTypes[string],
}

const edgeTypes: EdgeTypes = {
  circuitEdge: AnimatedCircuitEdge,
}

interface RoadmapDiagramProps {
  roadmapData: CareerPath
  /** The content of this roadmap's topics, in the same order as `roadmapData.skills`. */
  skills: Skill[]
  /** The signed-in student's progress from their account. */
  savedProgress: Progress
  userLoggedIn: boolean
}

function layoutRoadmap(roadmap: CareerPath, skills: Skill[]) {
  const nodes = skills.map((skill): Node<SkillNodeData> => ({
    id: skill.id,
    type: 'customNode',
    position: { x: 0, y: 0 },
    data: { skill, status: 'available' },
  }))
  const edges = roadmap.connections.map(({ source, target }): Edge => ({
    id: `e-${source}-${target}`, source, target, type: 'circuitEdge',
  }))
  return getLayoutedElements(nodes, edges, 'TB')
}

function DiagramContent({ roadmapData, skills, savedProgress, userLoggedIn }: RoadmapDiagramProps) {
  const { toast } = useToast()
  const searchParams = useSearchParams()
  
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(searchParams.get('skill'))
  const { setCenter } = useReactFlow()
  
  const [layout] = useState(() => layoutRoadmap(roadmapData, skills))
  // Holds positions and measured sizes only. Lock, search and hover states are added in `shownNodes`;
  // writing them back here could wipe a size while it is being measured, and the lines would disappear.
  const [nodes, , onNodesChange] = useNodesState(layout.nodes)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [phoneSearch, setPhoneSearch] = useState(false)
  const searchInput = useRef<HTMLInputElement>(null)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  
  const [progress, setProgress] = useState<Record<string, SkillProgressState>>(savedProgress)

  useEffect(() => {
    // Show the full width of the roadmap from its top, or the part around its first topic if that
    // would make the text too small. A direct link to a topic starts at that topic.
    const linked = layout.nodes.find((node) => node.id === new URLSearchParams(window.location.search).get('skill'))
    const timer = setTimeout(() => {
      if (linked) {
        setCenter(linked.position.x + 350, linked.position.y + 40, { zoom: 1 })
        return
      }
      const xs = layout.nodes.map((node) => node.position.x)
      const left = Math.min(...xs) - 40
      const right = Math.max(...xs) + NODE_WIDTH + 40
      const fit = window.innerWidth / (right - left)
      const zoom = fit >= 0.6 ? Math.min(1, fit) : 0.8
      const half = Math.min(window.innerWidth / zoom, right - left) / 2
      const x = Math.min(right - half, Math.max(left + half, layout.nodes[0].position.x + NODE_WIDTH / 2))
      const top = Math.min(...layout.nodes.map((node) => node.position.y))
      setCenter(x, top + (window.innerHeight - HEADER_HEIGHT) / 2 / zoom - 40, { zoom })
    }, 100)
    return () => clearTimeout(timer)
  }, [layout, setCenter])

  // Progress made in this browser before signing in. Finished topics win over the saved copy.
  useEffect(() => {
    const guest = readGuestProgress(roadmapData.id)
    if (Object.keys(guest).length === 0) return
    // localStorage is only readable after mount (not during SSR), so this sync must run in an effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress((current) => {
      const merged = { ...current }
      for (const [id, status] of Object.entries(guest)) {
        if (status === 'completed' || !merged[id]) merged[id] = status
      }
      return merged
    })
    if (userLoggedIn) importGuestProgress().catch((e) => console.error('Could not sync roadmap progress:', e))
  }, [roadmapData.id, userLoggedIn])

  // Helper to find all ancestors recursively
  const getAllAncestors = useCallback((nodeId: string, connections: {source: string, target: string}[]): Set<string> => {
    const ancestors = new Set<string>()
    const queue = [nodeId]
    
    while (queue.length > 0) {
      const current = queue.shift()!
      const parents = connections.filter(c => c.target === current).map(c => c.source)
      parents.forEach(p => {
        if (!ancestors.has(p)) {
          ancestors.add(p)
          queue.push(p)
        }
      })
    }
    return ancestors
  }, [])

  // Helper to check if a skill is locked (has unmet prerequisites)
  const isSkillLocked = useCallback((skillId: string, currentProgress: Record<string, SkillProgressState>) => {
    const parents = roadmapData.connections.filter(c => c.target === skillId).map(c => c.source)
    if (parents.length === 0) return false // No prereqs
    
    // If any parent is not completed/mastered, it's locked
    return parents.some(p => currentProgress[p] !== 'completed' && currentProgress[p] !== 'mastered')
  }, [roadmapData.connections])

  const query = searchQuery.trim().toLowerCase()

  // The hovered topic and everything that leads to it.
  const path = useMemo(
    () => hoveredNodeId ? getAllAncestors(hoveredNodeId, roadmapData.connections).add(hoveredNodeId) : null,
    [hoveredNodeId, getAllAncestors, roadmapData.connections],
  )

  const shownNodes = useMemo(() => nodes.map((n) => {
    const isMatch = query !== '' && n.data.skill.title.toLowerCase().includes(query)
    const onPath = path?.has(n.id) ?? false
    const saved = progress[n.id] ?? 'available'
    return {
      ...n,
      selected: n.id === selectedNodeId,
      data: {
        skill: n.data.skill,
        status: saved === 'available' && isSkillLocked(n.id, progress) ? 'locked' : saved,
        isHighlighted: isMatch,
        isDimmed: (query !== '' && !isMatch) || (path !== null && !onPath),
        isPathHovered: onPath,
      } satisfies SkillNodeData,
    }
  }), [nodes, query, path, progress, selectedNodeId, isSkillLocked])

  const shownEdges = useMemo(() => layout.edges.map((e) => {
    const onPath = path !== null && path.has(e.source) && path.has(e.target)
    return { ...e, data: { isHighlighted: onPath, isDimmed: query !== '' || (path !== null && !onPath) } }
  }), [layout.edges, query, path])

  // Move to the first topic that matches the search.
  useEffect(() => {
    if (query === '') return
    const match = layout.nodes.find((n) => n.data.skill.title.toLowerCase().includes(query))
    if (match) setCenter(match.position.x + NODE_WIDTH / 2, match.position.y, { zoom: 1.2, duration: 800 })
  }, [query, layout.nodes, setCenter])

  // Center on selected node when opening sidebar
  useEffect(() => {
    if (selectedNodeId) {
      const node = layout.nodes.find(n => n.id === selectedNodeId)
      if (node) {
        // Offset the center of the viewport to the right of the node
        // so the node itself is pushed to the left side of the screen
        setCenter(node.position.x + 350, node.position.y + 40, { zoom: 1.2, duration: 800 })
      }
    }
  }, [selectedNodeId, layout.nodes, setCenter])

  const openSkill = useCallback((id: string) => {
    setSelectedNodeId(id)
    window.history.replaceState(null, '', `?skill=${id}`)
  }, [])
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => openSkill(node.id), [openSkill])
  const onCanvasKeyDown = (e: React.KeyboardEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('.react-flow__node')?.dataset.id
    if (!id || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    openSkill(id)
  }

  const onNodeMouseEnter = useCallback((_: React.MouseEvent, node: Node) => setHoveredNodeId(node.id), [])
  const onNodeMouseLeave = useCallback(() => setHoveredNodeId(null), [])

  const handleCloseSidebar = useCallback(() => {
    setSelectedNodeId(null)
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  const handleStatusChange = async (status: SavedStatus) => {
    if (!selectedNodeId) return
    const nodeId = selectedNodeId
    const previous = progress[nodeId]
    setProgress((current) => ({ ...current, [nodeId]: status }))

    if (!userLoggedIn) {
      writeGuestProgress(roadmapData.id, { ...readGuestProgress(roadmapData.id), [nodeId]: status })
      return
    }

    const saved = await fetch('/api/roadmaps/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roadmapSlug: roadmapData.id, nodeId, status: toDbStatus(status) }),
    }).then((res) => res.ok, () => false)
    if (!saved) {
      setProgress((current) => ({ ...current, [nodeId]: previous ?? 'available' }))
      toast('Could not save your progress. Please try again.', 'error')
    }
  }

  const titlesOf = (ids: string[]) => skills.filter((s) => ids.includes(s.id)).map(({ id, title }) => ({ id, title }))
  const selectedNode = shownNodes.find((n) => n.id === selectedNodeId)

  return (
    <div className="flex flex-col h-screen w-full bg-[#0A0E1A] overflow-hidden">
      
      {/* HEADER BAR */}
      <header className="fixed top-0 w-full h-[60px] bg-[#0D0D0D] border-b border-[#3F3F46] z-[1100] px-4 md:px-6 flex items-center justify-between gap-2">
        <div className={`${phoneSearch ? 'hidden md:flex' : 'flex'} items-center gap-2 md:gap-4 overflow-hidden`}>
          <Link href="/roadmaps" className="font-body text-[13px] text-[#A1A1AA] hover:text-white flex items-center gap-1 transition-colors whitespace-nowrap">
            <ArrowLeft className="w-4 h-4" /> <span className="sr-only md:not-sr-only">All roadmaps</span>
          </Link>
          <div className="w-[1px] h-6 bg-[#3F3F46] shrink-0"></div>
          <h1 className="font-display font-semibold text-[1rem] md:text-[1.1rem] text-white truncate">
            {roadmapData.title}
          </h1>
        </div>

        <div className={`flex items-center gap-2 shrink-0 ${phoneSearch ? 'w-full md:w-auto' : ''}`}>
          <div className={`relative ${phoneSearch ? 'flex-1' : 'hidden'} md:block`}>
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInput}
              type="search"
              aria-label="Search skills"
              placeholder="Search skills (e.g. MQTT)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-[300px] bg-[#1A1A1A] border border-[#3F3F46] rounded-full pl-9 pr-4 py-2 font-body text-[13px] text-white focus:outline-none focus:border-orange focus:shadow-[0_0_10px_rgba(255,107,0,0.2)] transition-all"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              flushSync(() => setPhoneSearch(!phoneSearch))
              if (phoneSearch) setSearchQuery('')
              else searchInput.current?.focus()
            }}
            aria-label={phoneSearch ? 'Close search' : 'Search topics'}
            className="md:hidden p-2 text-[#A1A1AA] hover:text-white"
          >
            {phoneSearch ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* CANVAS */}
      <div className="relative w-full h-full pt-[60px] isolate z-0" onKeyDown={onCanvasKeyDown}>
        <ReactFlow
          nodes={shownNodes}
          edges={shownEdges}
          onNodesChange={onNodesChange}
          onNodeClick={onNodeClick}
          onNodeMouseEnter={onNodeMouseEnter}
          onNodeMouseLeave={onNodeMouseLeave}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          minZoom={0.2}
          maxZoom={2}
          panOnDrag={!selectedNode}
          panOnScroll={!selectedNode}
          zoomOnScroll={false}
          zoomOnDoubleClick={!selectedNode}
          zoomOnPinch={!selectedNode}
          nodesDraggable={false}
          nodesConnectable={false}
          panOnScrollMode={PanOnScrollMode.Free}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} color="#1E3050" gap={24} size={1} />
        </ReactFlow>
      </div>

      {/* LEARNING HUB PANEL */}
      <SkillPanel
        skill={selectedNode?.data.skill || null}
        status={selectedNode?.data.status || 'locked'}
        isOpen={!!selectedNode}
        onClose={handleCloseSidebar}
        onStatusChange={handleStatusChange}
        onNavigateToSkill={openSkill}
        signInHref={userLoggedIn ? undefined : `/auth?next=${encodeURIComponent(`/roadmaps/${roadmapData.id}`)}`}
        before={titlesOf(roadmapData.connections.filter((c) => c.target === selectedNodeId).map((c) => c.source))}
        after={titlesOf(roadmapData.connections.filter((c) => c.source === selectedNodeId).map((c) => c.target))}
      />
    </div>
  )
}

export default function RoadmapDiagram(props: RoadmapDiagramProps) {
  return (
    <ReactFlowProvider>
      <Suspense fallback={<div className="w-full h-screen bg-[#0A0E1A] flex items-center justify-center"><Loader2 className="w-8 h-8 text-orange animate-spin" /></div>}>
        <DiagramContent {...props} />
      </Suspense>
    </ReactFlowProvider>
  )
}
